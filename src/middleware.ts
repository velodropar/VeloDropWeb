import { NextRequest, NextResponse } from 'next/server';

const API_BASE = (
  process.env.API_INTERNAL_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:4000/api/v1'
).replace(/\/$/, '');

function accessTokenNeedsRefresh(token?: string): boolean {
  if (!token) return true;
  try {
    const payload = token.split('.')[1];
    if (!payload) return true;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')));
    return typeof claims.exp !== 'number' || claims.exp <= Math.floor(Date.now() / 1000) + 60;
  } catch {
    return true;
  }
}

function clearSession(response: NextResponse) {
  for (const name of ['velodrop_session', 'velodrop_refresh']) {
    response.cookies.set(name, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const accessToken = request.cookies.get('velodrop_session')?.value;
  const refreshToken = request.cookies.get('velodrop_refresh')?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.redirect(new URL('/ingresar', request.url));
  }

  if (!accessTokenNeedsRefresh(accessToken)) {
    return NextResponse.next();
  }

  if (!refreshToken) {
    return clearSession(NextResponse.redirect(new URL('/ingresar', request.url)));
  }

  try {
    const upstream = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));

    if (!upstream.ok || !data.accessToken || !data.refreshToken) {
      return clearSession(NextResponse.redirect(new URL('/ingresar', request.url)));
    }

    // Forward the rotated access token to this request's server components.
    request.cookies.set('velodrop_session', data.accessToken);
    request.cookies.set('velodrop_refresh', data.refreshToken);
    const response = NextResponse.next({ request: { headers: request.headers } });
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };
    response.cookies.set('velodrop_session', data.accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60,
    });
    response.cookies.set('velodrop_refresh', data.refreshToken, {
      ...cookieOptions,
      maxAge: 30 * 24 * 60 * 60,
    });
    return response;
  } catch {
    // Keep the existing cookies during a transient upstream outage.
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/mi-cuenta/:path*', '/admin/:path*'],
};

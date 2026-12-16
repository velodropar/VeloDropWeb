import { NextRequest, NextResponse } from 'next/server';

const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');
export const runtime = 'nodejs';

function fail(request: NextRequest, reason = 'failed') {
  const response = NextResponse.redirect(new URL(`/ingresar?google=${reason}`, request.url));
  response.cookies.set('velodrop_google_state', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const browserState = request.cookies.get('velodrop_google_state')?.value;
  if (request.nextUrl.searchParams.has('error')) return fail(request, 'cancelled');
  if (!code || !state || !browserState || state !== browserState) return fail(request);
  try {
    const completed = await fetch(`${API_BASE}/auth/google/complete`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, state }), cache: 'no-store',
    });
    const ticketData = await completed.json().catch(() => ({}));
    if (!completed.ok || !ticketData.ticket) return fail(request);
    const upstream = await fetch(`${API_BASE}/auth/google/exchange`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket: ticketData.ticket }), cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || !data.accessToken || !data.refreshToken || !data.user) return fail(request);
    const requestedNext = typeof data.nextPath === 'string' ? data.nextPath : '/mi-cuenta';
    const nextUrl = new URL(requestedNext, request.url);
    const next = nextUrl.origin === request.nextUrl.origin
      ? `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`
      : '/mi-cuenta';
    const response = NextResponse.redirect(new URL(next, request.url));
    response.cookies.set('velodrop_session', data.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 15 * 60 });
    response.cookies.set('velodrop_refresh', data.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 });
    response.cookies.set('velodrop_google_state', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
    return response;
  } catch {
    return fail(request);
  }
}

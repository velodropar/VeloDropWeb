import { NextRequest, NextResponse } from 'next/server';
const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');
export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  const ticket = request.nextUrl.searchParams.get('ticket');
  if (!ticket || ticket.length > 256) return NextResponse.redirect(new URL('/ingresar?google=failed', request.url));
  try {
    const upstream = await fetch(`${API_BASE}/auth/google/exchange`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket }), cache: 'no-store' });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || !data.accessToken || !data.user) return NextResponse.redirect(new URL('/ingresar?google=failed', request.url));
    const next = typeof data.nextPath === 'string' && data.nextPath.startsWith('/') && !data.nextPath.startsWith('//') ? data.nextPath : '/mi-cuenta';
    const response = NextResponse.redirect(new URL(next, request.url));
    response.cookies.set('velodrop_session', data.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 15 * 60 });
    return response;
  } catch { return NextResponse.redirect(new URL('/ingresar?google=failed', request.url)); }
}
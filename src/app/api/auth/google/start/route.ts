import { NextRequest, NextResponse } from 'next/server';
const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');
export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get('next') ?? '/mi-cuenta';
  const next = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/mi-cuenta';
  try {
    const upstream = await fetch(`${API_BASE}/auth/google/start?next=${encodeURIComponent(next)}`, { cache: 'no-store', redirect: 'manual' });
    const location = upstream.headers.get('location');
    if (upstream.status >= 300 && upstream.status < 400 && location) return NextResponse.redirect(location);
    return NextResponse.redirect(new URL('/ingresar?google=unavailable', request.url));
  } catch { return NextResponse.redirect(new URL('/ingresar?google=unavailable', request.url)); }
}
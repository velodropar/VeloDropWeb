import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API_BASE = (
  process.env.API_INTERNAL_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:4000/api/v1'
).replace(/\/$/, '');

export const runtime = 'nodejs';

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get('velodrop_refresh')?.value;

  if (refreshToken) {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      });
    } catch {
      // Clear browser cookies even if the upstream API is temporarily unavailable.
    }
  }

  const response = NextResponse.redirect(new URL('/ingresar', process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'));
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

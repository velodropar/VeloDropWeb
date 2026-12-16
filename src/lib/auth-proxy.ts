import { NextResponse } from 'next/server';

const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');

export async function proxyAuthRequest(action: 'login' | 'register', request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Solicitud inválida' }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${API_BASE}/auth/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return NextResponse.json(
        { message: data.message ?? 'No pudimos validar tus datos' },
        { status: upstream.status },
      );
    }

    if (!data?.accessToken || !data?.refreshToken || !data?.user) {
      return NextResponse.json({ message: 'La API devolvió una respuesta de autenticación incompleta' }, { status: 502 });
    }

    const response = NextResponse.json({ user: data.user });
    response.cookies.set('velodrop_session', data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    });
    response.cookies.set('velodrop_refresh', data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'No pudimos conectar con VeloDrop. Intentá nuevamente.' }, { status: 502 });
  }
}

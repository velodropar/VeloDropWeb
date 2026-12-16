import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { randomUUID } from 'node:crypto';

export const runtime = 'nodejs';

const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');

export async function POST(request: Request) {
  const requestHeaders = await headers();
  const origin = requestHeaders.get('origin');
  const host = requestHeaders.get('host');
  if (origin) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ message: 'Origen no permitido' }, { status: 403 });
    } catch { return NextResponse.json({ message: 'Origen no válido' }, { status: 403 }); }
  }

  const session = (await cookies()).get('velodrop_session')?.value;
  if (!session) return NextResponse.json({ message: 'Iniciá sesión para continuar' }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ message: 'Solicitud inválida' }, { status: 400 }); }

  try {
    const upstream = await fetch(`${API_BASE}/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session}`,
        'Idempotency-Key': request.headers.get('idempotency-key') ?? randomUUID(),
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'No pudimos conectar con el servidor de compras.' }, { status: 502 });
  }
}

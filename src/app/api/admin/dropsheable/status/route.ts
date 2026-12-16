import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API_BASE = (
  process.env.API_INTERNAL_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:4000/api/v1'
).replace(/\/$/, '');

export const runtime = 'nodejs';

export async function GET() {
  const token = (await cookies()).get('velodrop_session')?.value;
  if (!token) return NextResponse.json({ message: 'No autenticado' }, { status: 401 });

  try {
    const upstream = await fetch(`${API_BASE}/admin/suppliers/dropsheable/status`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'No se pudo conectar con el backend' }, { status: 502 });
  }
}

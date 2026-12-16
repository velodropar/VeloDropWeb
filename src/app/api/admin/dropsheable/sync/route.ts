import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API_BASE = (
  process.env.API_INTERNAL_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:4000/api/v1'
).replace(/\/$/, '');

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST() {
  const token = (await cookies()).get('velodrop_session')?.value;
  if (!token) return NextResponse.json({ message: 'No autenticado' }, { status: 401 });

  try {
    const upstream = await fetch(`${API_BASE}/admin/suppliers/dropsheable/sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(55_000),
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'La sincronización superó el tiempo de espera o el backend no está disponible' }, { status: 504 });
  }
}

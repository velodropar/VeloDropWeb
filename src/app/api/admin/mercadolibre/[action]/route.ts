import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
export const runtime = 'nodejs';
const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');
export async function GET(_request: Request, context: { params: Promise<{ action: string }> }) {
  const h = await headers(); const origin = h.get('origin'); const host = h.get('host');
  if (origin) { try { if (new URL(origin).host !== host) return NextResponse.json({ message: 'Origen no permitido' }, { status: 403 }); } catch { return NextResponse.json({ message: 'Origen no válido' }, { status: 403 }); } }
  const session = (await cookies()).get('velodrop_session')?.value;
  if (!session) return NextResponse.json({ message: 'Iniciá sesión' }, { status: 401 });
  const { action } = await context.params;
  if (!['connect', 'status', 'items', 'orders'].includes(action)) return NextResponse.json({ message: 'Acción no válida' }, { status: 404 });
  try {
    const upstream = await fetch(`${API_BASE}/integrations/mercadolibre/${action}`, { headers: { Authorization: `Bearer ${session}` }, cache: 'no-store' });
    const data = await upstream.json().catch(() => ({})); return NextResponse.json(data, { status: upstream.status });
  } catch { return NextResponse.json({ message: 'No pudimos conectar con el backend.' }, { status: 502 }); }
}

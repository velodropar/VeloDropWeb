import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';

export const runtime = 'nodejs';
const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');

async function authorize(method: string) {
  const h = await headers();
  const origin = h.get('origin');
  const host = h.get('host');
  if (method !== 'GET' && !origin) return { error: NextResponse.json({ message: 'Falta validar el origen de la solicitud' }, { status: 403 }) };
  if (origin) {
    try {
      if (new URL(origin).host !== host) return { error: NextResponse.json({ message: 'Origen no permitido' }, { status: 403 }) };
    } catch {
      return { error: NextResponse.json({ message: 'Origen no válido' }, { status: 403 }) };
    }
  }
  const session = (await cookies()).get('velodrop_session')?.value;
  if (!session) return { error: NextResponse.json({ message: 'Iniciá sesión' }, { status: 401 }) };
  return { session };
}

function isAllowed(method: string, path: string[]) {
  const joined = path.join('/');
  if (method === 'GET') return ['candidates', 'listings', 'supplier-fulfillments', 'analytics', 'agent/insights', 'questions', 'claims'].includes(joined) || joined === 'categories/suggest';
  if (method === 'POST') return ['sync-stock', 'import-existing'].includes(joined) || /^products\/[A-Za-z0-9_-]+\/(publish|profitability)$/.test(joined) || /^questions\/\d+\/answer$/.test(joined);
  if (method === 'PATCH') return /^supplier-fulfillments\/[A-Za-z0-9_-]+$/.test(joined);
  return false;
}

async function proxy(request: Request, context: { params: Promise<{ path: string[] }> }, method: string) {
  const auth = await authorize(method);
  if (auth.error) return auth.error;
  const { path } = await context.params;
  if (!Array.isArray(path) || !isAllowed(method, path)) {
    return NextResponse.json({ message: 'Operación no permitida' }, { status: 404 });
  }
  const url = new URL(request.url);
  const body = method === 'GET' ? undefined : await request.text();
  if (body && body.length > 100_000) return NextResponse.json({ message: 'Solicitud demasiado grande' }, { status: 413 });
  try {
    const upstream = await fetch(`${API_BASE}/integrations/mercadolibre/${path.map(encodeURIComponent).join('/')}${url.search}`, {
      method,
      headers: {
        Authorization: `Bearer ${auth.session}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(30_000),
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'No pudimos conectar con el backend.' }, { status: 502 });
  }
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context, 'GET');
}
export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context, 'POST');
}
export async function PATCH(request: Request, context: { params: Promise<{ path: string[] }> }) {
  return proxy(request, context, 'PATCH');
}

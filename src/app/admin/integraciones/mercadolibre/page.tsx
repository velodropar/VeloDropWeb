import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import MercadoLibrePanel from '@/components/mercadolibre-panel';
import MercadoLibreOperationsPanel from '@/components/mercadolibre-operations-panel';
const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mercado Libre | VeloDrop' };
export default async function MercadoLibreAdminPage() {
  const token = (await cookies()).get('velodrop_session')?.value; if (!token) redirect('/ingresar');
  try {
    const response = await fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) redirect('/ingresar'); const user = await response.json(); if (user.role !== 'ADMIN') redirect('/mi-cuenta');
  } catch { redirect('/ingresar'); }
  let status = { connected: false, nickname: null as string | null, email: null as string | null, userId: null as string | null, expiresAt: null as string | null };
  try { const response = await fetch(`${API_BASE}/integrations/mercadolibre/status`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }); if (response.ok) status = await response.json(); } catch { /* Keep disconnected state when API is unavailable. */ }
  return <main className="auth-shell supplier-admin-shell"><Link href="/" className="wordmark">velo<span>drop</span><i>.</i></Link><section className="auth-panel supplier-admin-card"><div className="eyebrow">PANEL DE ADMINISTRACIÓN</div><h1>Mercado<br /><em>Libre.</em></h1><p className="auth-intro">Conectá tu cuenta de vendedor para consultar publicaciones y ventas desde VeloDrop.</p><MercadoLibrePanel initialStatus={status} />{status.connected && <MercadoLibreOperationsPanel />}<Link href="/mi-cuenta" className="auth-back">← Volver a mi cuenta</Link></section></main>;
}

import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import DropsheableSyncPanel from '@/components/dropsheable-sync-panel';

const API_BASE = (
  process.env.API_INTERNAL_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:4000/api/v1'
).replace(/\/$/, '');

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Proveedor Dropsheable | VeloDrop' };

type SupplierStatus = {
  configured: boolean;
  status: string;
  productsLinked: number;
  syncJobs: number;
  lastSyncedAt: string | null;
};

export default async function DropsheableAdminPage() {
  const token = (await cookies()).get('velodrop_session')?.value;
  if (!token) redirect('/ingresar');

  let user: { role?: string } | null = null;
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (response.ok) user = await response.json();
  } catch {
    user = null;
  }

  if (!user) redirect('/ingresar');
  if (user.role !== 'ADMIN') redirect('/mi-cuenta');

  let supplierStatus: SupplierStatus = {
    configured: false,
    status: 'UNKNOWN',
    productsLinked: 0,
    syncJobs: 0,
    lastSyncedAt: null,
  };
  try {
    const response = await fetch(`${API_BASE}/admin/suppliers/dropsheable/status`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (response.ok) supplierStatus = await response.json();
  } catch {
    // Keep a safe empty status; the panel will still show the missing connection.
  }

  return (
    <main className="auth-shell supplier-admin-shell">
      <Link href="/" className="wordmark">velo<span>drop</span><i>.</i></Link>
      <section className="auth-panel supplier-admin-card">
        <div className="eyebrow">PANEL DE ADMINISTRACIÓN</div>
        <h1>Proveedor<br /><em>Dropsheable.</em></h1>
        <p className="auth-intro">Controlá la conexión, importá el catálogo y mantené el stock sincronizado con el proveedor.</p>
        <DropsheableSyncPanel initialStatus={supplierStatus} />
        <Link href="/mi-cuenta" className="auth-back">← Volver a mi cuenta</Link>
      </section>
    </main>
  );
}

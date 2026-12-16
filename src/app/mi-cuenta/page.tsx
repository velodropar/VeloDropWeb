import Link from 'next/link';
import GoogleSignIn from '@/components/google-sign-in';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mi cuenta | VeloDrop' };

export default async function AccountPage() {
  const token = (await cookies()).get('velodrop_session')?.value;
  if (!token) redirect('/ingresar');

  let user: { id: string; email: string; role: string } | null = null;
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

  return (
    <main className="auth-shell">
      <Link href="/" className="wordmark">velo<span>drop</span><i>.</i></Link>
      <section className="auth-panel account-panel">
        <div className="eyebrow">TU ESPACIO VELODROP</div>
        <h1>Hola,<br /><em>bienvenido.</em></h1>
        <p className="auth-intro">{user.email}</p>
        <div className="account-details"><span>Estado de sesión</span><strong>Activa</strong><span>Tipo de cuenta</span><strong>{user.role === 'CUSTOMER' ? 'Cliente' : user.role}</strong></div>
        <div className="account-google"><p>Acceso con Google</p><GoogleSignIn next="/mi-cuenta" label="Continuar con mi cuenta Google" /><small>Usá el mismo correo verificado de esta cuenta para conservar tus permisos.</small></div>
        {user.role === 'ADMIN' && <><Link href="/admin/proveedores/dropsheable" className="auth-back">Administrar proveedor Dropsheable →</Link><Link href="/admin/integraciones/mercadolibre" className="auth-back">Conectar Mercado Libre →</Link></>}
        <form action="/api/auth/logout" method="post"><button className="button-primary auth-submit" type="submit">Cerrar sesión <span>↗</span></button></form>
        <Link href="/" className="auth-back">← Volver a la tienda</Link>
      </section>
    </main>
  );
}

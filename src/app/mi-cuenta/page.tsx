import Link from 'next/link';
import GoogleSignIn from '@/components/google-sign-in';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');

type OrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  total: string | number;
  currency: string;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; lineTotal: string | number }[];
};

const orderStatus: Record<string, string> = {
  PENDING_PAYMENT: 'Pendiente de pago',
  PAID: 'Pagado',
  PROCESSING: 'En preparación',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
  REFUNDED: 'Reembolsado',
};

function formatOrderPrice(value: string | number, currency: string) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value));
}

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

  let orders: OrderSummary[] = [];
  let ordersUnavailable = false;
  try {
    const response = await fetch(`${API_BASE}/orders/me?limit=10`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.items)) orders = data.items as OrderSummary[];
      else ordersUnavailable = true;
    } else {
      ordersUnavailable = true;
    }
  } catch {
    ordersUnavailable = true;
  }

  return (
    <main className="auth-shell">
      <Link href="/" className="wordmark">velo<span>drop</span><i>.</i></Link>
      <section className="auth-panel account-panel">
        <div className="eyebrow">TU ESPACIO VELODROP</div>
        <h1>Hola,<br /><em>bienvenido.</em></h1>
        <p className="auth-intro">{user.email}</p>
        <div className="account-details"><span>Estado de sesión</span><strong>Activa</strong><span>Tipo de cuenta</span><strong>{user.role === 'CUSTOMER' ? 'Cliente' : user.role}</strong></div>
        <section className="account-orders" aria-labelledby="account-orders-title">
          <div className="account-orders-heading">
            <div><span className="eyebrow">TU ACTIVIDAD</span><h2 id="account-orders-title">Mis compras</h2></div>
            <span>{orders.length} recientes</span>
          </div>
          {ordersUnavailable ? (
            <div className="account-orders-empty"><p>Por el momento no pudimos cargar tu historial. Intentá nuevamente más tarde.</p></div>
          ) : orders.length ? (
            <div className="account-order-list">
              {orders.map((order) => (
                <article className="account-order-card" key={order.id}>
                  <div className="account-order-top">
                    <div><strong>{order.orderNumber}</strong><small>{new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' }).format(new Date(order.createdAt))}</small></div>
                    <span className={`account-order-status status-${order.status.toLowerCase()}`}>{orderStatus[order.status] ?? order.status}</span>
                  </div>
                  <ul>
                    {order.items.map((item) => <li key={item.id}><span>{item.quantity} × {item.productName}</span><strong>{formatOrderPrice(item.lineTotal, order.currency)}</strong></li>)}
                  </ul>
                  <div className="account-order-bottom"><span>Total</span><strong>{formatOrderPrice(order.total, order.currency)}</strong></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="account-orders-empty"><p>Todavía no tenés compras registradas.</p><Link href="/catalogo">Explorar productos →</Link></div>
          )}
        </section>
        <div className="account-google"><p>Acceso con Google</p><GoogleSignIn next="/mi-cuenta" label="Continuar con mi cuenta Google" /><small>Usá el mismo correo verificado de esta cuenta para conservar tus permisos.</small></div>
        {user.role === 'ADMIN' && <><Link href="/admin/proveedores/dropsheable" className="auth-back">Administrar proveedor Dropsheable →</Link><Link href="/admin/integraciones/mercadolibre" className="auth-back">Conectar Mercado Libre →</Link></>}
        <form action="/api/auth/logout" method="post"><button className="button-primary auth-submit" type="submit">Cerrar sesión <span>↗</span></button></form>
        <Link href="/" className="auth-back">← Volver a la tienda</Link>
      </section>
    </main>
  );
}

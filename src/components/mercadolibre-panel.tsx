'use client';
import { useState } from 'react';
type Status = { connected: boolean; nickname: string | null; email: string | null; userId: string | null; expiresAt: string | null };
export default function MercadoLibrePanel({ initialStatus }: { initialStatus: Status }) {
  const [status, setStatus] = useState(initialStatus); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function connect() {
    setBusy(true); setError('');
    try { const response = await fetch('/api/admin/mercadolibre/connect', { cache: 'no-store' }); const data = await response.json(); if (!response.ok || !data.authorizationUrl) throw new Error(data.message ?? 'No se pudo iniciar la conexión.'); window.location.assign(data.authorizationUrl); }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo conectar con Mercado Libre.'); setBusy(false); }
  }
  async function refreshStatus() {
    setBusy(true); setError('');
    try { const response = await fetch('/api/admin/mercadolibre/status', { cache: 'no-store' }); const data = await response.json(); if (!response.ok) throw new Error(data.message ?? 'No se pudo consultar el estado.'); setStatus(data); }
    catch (err) { setError(err instanceof Error ? err.message : 'Error de conexión.'); } finally { setBusy(false); }
  }
  return <section className="supplier-admin-panel"><div className="supplier-admin-grid"><div><span>Estado</span><strong>{status.connected ? 'Cuenta conectada' : 'Sin conectar'}</strong></div><div><span>Usuario vendedor</span><strong>{status.nickname ?? '—'}</strong></div><div><span>Correo de cuenta</span><strong>{status.email ?? '—'}</strong></div><div><span>ID de Mercado Libre</span><strong>{status.userId ?? '—'}</strong></div></div><button className="button-primary supplier-sync-button" type="button" onClick={status.connected ? refreshStatus : connect} disabled={busy}>{busy ? 'Conectando…' : status.connected ? 'Actualizar conexión' : 'Conectar mi Mercado Libre'} <span>↗</span></button>{status.connected && <p className="auth-hint">La autorización se guarda cifrada en el backend. VeloDrop no solicita ni almacena tu contraseña de Mercado Libre.</p>}{error && <p className="auth-error" role="alert">{error}</p>}<p className="auth-hint">La conexión usa OAuth oficial. Podrás revocar el acceso desde la configuración de aplicaciones de Mercado Libre.</p></section>;
}

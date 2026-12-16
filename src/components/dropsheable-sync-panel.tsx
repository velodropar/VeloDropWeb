'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type SyncStatus = {
  configured: boolean;
  status: string;
  productsLinked: number;
  syncJobs: number;
  lastSyncedAt: string | null;
};

export default function DropsheableSyncPanel({ initialStatus }: { initialStatus: SyncStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function synchronize() {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const response = await fetch('/api/admin/dropsheable/sync', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message ?? 'No se pudo completar la sincronización.');
        return;
      }
      setMessage(`Sincronización completada: ${data.imported ?? 0} productos procesados; ${data.skipped ?? 0} omitidos.`);
      const refreshed = await fetch('/api/admin/dropsheable/status', { cache: 'no-store' });
      if (refreshed.ok) setStatus(await refreshed.json());
      router.refresh();
    } catch {
      setError('No se pudo conectar con VeloDrop. Revisá el estado del backend.');
    } finally {
      setBusy(false);
    }
  }


  async function synchronizeStockOnly() {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const response = await fetch('/api/admin/dropsheable/sync-stock', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message ?? 'No se pudo actualizar el stock.');
        return;
      }
      setMessage('Stock actualizado: ' + (data.updated ?? 0) + ' productos; ' + (data.missing ?? 0) + ' sin coincidencia en el feed.');
      const refreshed = await fetch('/api/admin/dropsheable/status', { cache: 'no-store' });
      if (refreshed.ok) setStatus(await refreshed.json());
      router.refresh();
    } catch {
      setError('No se pudo conectar con VeloDrop. Revisá el estado del backend.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="supplier-admin-panel">
      <div className="supplier-admin-grid">
        <div><span>Estado de conexión</span><strong>{status.configured ? 'Credenciales configuradas' : 'Falta configurar API Key'}</strong></div>
        <div><span>Productos vinculados</span><strong>{status.productsLinked.toLocaleString('es-AR')}</strong></div>
        <div><span>Sincronizaciones registradas</span><strong>{status.syncJobs.toLocaleString('es-AR')}</strong></div>
        <div><span>Última sincronización</span><strong>{status.lastSyncedAt ? new Date(status.lastSyncedAt).toLocaleString('es-AR') : 'Todavía no ejecutada'}</strong></div>
      </div>
      <div className="supplier-sync-actions">
        <button className="button-primary supplier-sync-button" type="button" onClick={synchronize} disabled={busy || !status.configured}>
          {busy ? 'Sincronizando…' : 'Importar catálogo completo'} <span>↗</span>
        </button>
        <button className="supplier-stock-button" type="button" onClick={synchronizeStockOnly} disabled={busy || !status.configured}>
          {busy ? 'Actualizando…' : 'Actualizar solo existencias'}
        </button>
      </div>
      {message && <p className="supplier-sync-success" role="status">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <p className="auth-hint">El catálogo completo se importa bajo demanda y también cada 6 horas. Las existencias se actualizan automáticamente cada 15 minutos, descontando reservas activas. Solo una persona administradora puede ejecutar sincronizaciones manuales.</p>
    </section>
  );
}

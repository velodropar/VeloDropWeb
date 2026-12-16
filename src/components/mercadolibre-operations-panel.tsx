'use client';

import { useCallback, useEffect, useState } from 'react';

type Candidate = {
  id: string; name: string; sku: string | null; price: string | number; stock: number;
  supplierCost: string | number | null; supplierStock: number; supplierName: string | null;
  images: Array<{ url: string }>;
};
type Listing = {
  id: string; itemId: string; status: string; price: string | number; availableQuantity: number;
  lastSyncedAt: string | null; lastError: string | null;
  product: { id: string; name: string; sku: string | null; price: string | number; stock: number };
};
type Fulfillment = {
  id: string; status: string; cost: string | number; trackingNumber: string | null; trackingUrl: string | null;
  supplier: { name: string };
  marketplaceOrder: { remoteOrderId: string; status: string; totalAmount: string | number; currency: string; shippingId: string | null; rawItems: unknown };
};
type CategorySuggestion = { categoryId: string; categoryName: string; domainName: string; attributes: Array<{ id: string; value_id?: string; value_name?: string }> };
type Analytics = { orders: number; grossSales: number; supplierCosts: number; grossAfterSupplierCost: number; listings: number; pendingFulfillments: number; failedListings: number; note: string };
type Insight = { type: string; title: string; detail: string; itemId: string };
type Question = { id: number; text: string; status: string; item_id: string; date_created: string; from?: { id?: number }; answer?: { text?: string } };
type Claim = { id: number; status: string; type: string; stage: string; date_created: string; reason_id: string; resource_id: number };
type Profit = {
  salePrice: number; supplierCost: number; marketplaceFee: number; shippingCost: number;
  taxes: number; fixedCosts: number; netProfit: number; marginPercent: number;
  minimumPriceForTargetMargin: number | null; profitable: boolean; note: string;
};

const money = (value: string | number) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 }).format(Number(value));
const statusLabel: Record<string, string> = {
  PENDING: 'Pendiente de gestión', PAYMENT_REQUIRED: 'Pago al proveedor pendiente', PAID: 'Pagado al proveedor',
  PROCESSING: 'En preparación', SHIPPED: 'Despachado', DELIVERED: 'Entregado', ISSUE: 'Incidencia', CANCELLED: 'Cancelado',
};

export default function MercadoLibreOperationsPanel() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [fulfillments, setFulfillments] = useState<Fulfillment[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [questionReplies, setQuestionReplies] = useState<Record<number, string>>({});
  const [categoryId, setCategoryId] = useState('');
  const [categoryQuery, setCategoryQuery] = useState('');
  const [categorySuggestions, setCategorySuggestions] = useState<CategorySuggestion[]>([]);
  const [listingTypeId, setListingTypeId] = useState('gold_special');
  const [attributes, setAttributes] = useState('[]');
  const [fee, setFee] = useState('');
  const [shipping, setShipping] = useState('');
  const [tax, setTax] = useState('0');
  const [fixed, setFixed] = useState('0');
  const [target, setTarget] = useState('15');
  const [profit, setProfit] = useState<Record<string, Profit>>({});
  const [publishPrices, setPublishPrices] = useState<Record<string, string>>({});
  const [tracking, setTracking] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [a, b, c, d, e, q, cl] = await Promise.all([
        fetch('/api/admin/mercadolibre/operations/candidates', { cache: 'no-store' }),
        fetch('/api/admin/mercadolibre/operations/listings', { cache: 'no-store' }),
        fetch('/api/admin/mercadolibre/operations/supplier-fulfillments', { cache: 'no-store' }),
        fetch('/api/admin/mercadolibre/operations/analytics', { cache: 'no-store' }),
        fetch('/api/admin/mercadolibre/operations/agent/insights', { cache: 'no-store' }),
        fetch('/api/admin/mercadolibre/operations/questions', { cache: 'no-store' }),
        fetch('/api/admin/mercadolibre/operations/claims', { cache: 'no-store' }),
      ]);
      const [ad, bd, cd, dd, ed, qd, cld] = await Promise.all([a.json(), b.json(), c.json(), d.json(), e.json(), q.json().catch(() => ({})), cl.json().catch(() => ({}))]);
      if (!a.ok || !b.ok || !c.ok || !d.ok || !e.ok) throw new Error(ad.message ?? bd.message ?? cd.message ?? dd.message ?? ed.message ?? 'No se pudieron cargar las operaciones.');
      setCandidates(Array.isArray(ad) ? ad : []);
      setListings(Array.isArray(bd) ? bd : []);
      setFulfillments(Array.isArray(cd) ? cd : []);
      setAnalytics(dd);
      setInsights(Array.isArray(ed.suggestions) ? ed.suggestions : []);
      setQuestions(q.ok && Array.isArray(qd.questions) ? qd.questions : []);
      setClaims(cl.ok && Array.isArray(cld.data) ? cld.data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las operaciones.');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function run(path: string, method: 'POST' | 'PATCH', body?: unknown) {
    setBusy(path); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/mercadolibre/operations/${path}`, {
        method, headers: { 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? 'La operación no se pudo completar.');
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error de conexión.');
      return null;
    } finally {
      setBusy('');
    }
  }


  async function searchCategories() {
    setBusy('categories/suggest'); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/mercadolibre/operations/categories/suggest?q=${encodeURIComponent(categoryQuery)}`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? 'No se pudieron sugerir categorías.');
      setCategorySuggestions(Array.isArray(data) ? data : []);
      if (!Array.isArray(data) || !data.length) setNotice('No encontramos una categoría. Probá con el nombre exacto del producto.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al buscar categorías.');
    } finally {
      setBusy('');
    }
  }

  function chooseCategory(item: CategorySuggestion) {
    setCategoryId(item.categoryId);
    setAttributes(JSON.stringify(item.attributes.map((attribute) => ({
      id: attribute.id,
      ...(attribute.value_id ? { value_id: attribute.value_id } : {}),
      ...(attribute.value_name ? { value_name: attribute.value_name } : {}),
    })), null, 2));
    setCategorySuggestions([]);
    setNotice(`Categoría seleccionada: ${item.categoryName}. Revisá los atributos antes de publicar.`);
  }



  async function answerBuyerQuestion(question: Question) {
    const reply = (questionReplies[question.id] ?? '').trim();
    if (!reply) { setError('Escribí una respuesta antes de enviarla.'); return; }
    if (!window.confirm('¿Enviar esta respuesta al comprador en Mercado Libre?')) return;
    const data = await run(`questions/${question.id}/answer`, 'POST', { text: reply });
    if (data) {
      setNotice('Respuesta enviada a Mercado Libre.');
      setQuestionReplies((old) => ({ ...old, [question.id]: '' }));
      await load();
    }
  }

  async function importExisting() {
    const data = await run('import-existing', 'POST', {});
    if (data) { setNotice('Publicaciones revisadas: ' + (data.checked ?? 0) + '; vinculadas por SKU: ' + (data.imported ?? 0) + '; sin coincidencia: ' + (data.skipped ?? 0) + '.'); await load(); }
  }

  async function syncStock() {
    const data = await run('sync-stock', 'POST', {});
    if (data) { setNotice(`Sincronización terminada: ${data.updated} actualizadas, ${data.failed} con error.`); await load(); }
  }

  async function publish(product: Candidate) {
    const salePrice = Number(publishPrices[product.id] ?? '');
    if (!Number.isFinite(salePrice) || salePrice <= 0) { setError('Ingresá el precio final al que querés vender este producto. No usamos el costo del proveedor como precio de venta.'); return; }
    let parsed: unknown;
    try {
      parsed = JSON.parse(attributes);
      if (!Array.isArray(parsed)) throw new Error('Los atributos deben ser una lista JSON.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Atributos JSON inválidos.');
      return;
    }
    if (!categoryId.trim()) { setError('Ingresá el ID de categoría de Mercado Libre para publicar.'); return; }
    if (!window.confirm(`¿Publicar "${product.name}" en tu cuenta de Mercado Libre?`)) return;
    const data = await run(`products/${encodeURIComponent(product.id)}/publish`, 'POST', {
      categoryId: categoryId.trim(), listingTypeId, price: salePrice, attributes: parsed,
    });
    if (data) { setNotice(`Publicación creada: ${data.itemId}. Stock inicial: ${data.availableQuantity}.`); await load(); }
  }

  async function calculate(product: Candidate) {
    const salePrice = Number(publishPrices[product.id] ?? '');
    if (!Number.isFinite(salePrice) || salePrice <= 0) { setError('Ingresá primero el precio de venta que querés evaluar.'); return; }
    if (fee.trim() === '' || shipping.trim() === '') { setError('Ingresá la comisión estimada de Mercado Libre y el costo de envío para calcular la rentabilidad.'); return; }
    const data = await run(`products/${encodeURIComponent(product.id)}/profitability`, 'POST', {
      salePrice, marketplaceFeePercent: Number(fee), shippingCost: Number(shipping), taxPercent: Number(tax || 0),
      fixedCosts: Number(fixed || 0), targetMarginPercent: Number(target || 0),
    });
    if (data) setProfit((old) => ({ ...old, [product.id]: data as Profit }));
  }

  async function updateFulfillment(item: Fulfillment, status: string) {
    const value = tracking[item.id] ?? item.trackingNumber ?? '';
    if (status === 'SHIPPED' && !value.trim()) { setError('Cargá el número de seguimiento antes de marcar el pedido como despachado.'); return; }
    const data = await run(`supplier-fulfillments/${encodeURIComponent(item.id)}`, 'PATCH', {
      status, ...(value.trim() ? { trackingNumber: value.trim() } : {}),
    });
    if (data) { setNotice(`Orden ${item.marketplaceOrder.remoteOrderId}: estado actualizado.`); await load(); }
  }

  return (
    <section className="ml-operations">
      <div className="ml-operations-heading">
        <div><span className="eyebrow">CENTRO DE OPERACIONES</span><h2>Tu negocio, conectado.</h2><p>Catálogo, publicaciones, rentabilidad y pedidos del proveedor.</p></div>
        <button type="button" className="supplier-sync-button" disabled={!!busy} onClick={() => void load()}>Actualizar datos ↻</button>
      </div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="ml-notice" role="status">{notice}</p>}

      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">01 / INVENTARIO</span><h3>Stock sincronizado</h3></div><div className="ml-section-actions"><button type="button" className="ml-secondary-button" disabled={!!busy} onClick={() => void importExisting()}>{busy === 'import-existing' ? 'Importando…' : 'Importar publicaciones existentes'}</button><button className="button-primary" type="button" disabled={!!busy || !listings.length} onClick={() => void syncStock()}>{busy === 'sync-stock' ? 'Sincronizando…' : 'Sincronizar stock ahora'}</button></div></div>
        <p className="ml-muted">La cantidad publicada se calcula desde el stock disponible del proveedor menos el margen de seguridad configurado en el backend. El precio no se modifica automáticamente.</p>
        <div className="ml-stats-row"><div><strong>{candidates.length}</strong><span>Productos listos para publicar</span></div><div><strong>{listings.length}</strong><span>Publicaciones vinculadas</span></div><div><strong>{listings.filter((item) => item.lastError).length}</strong><span>Alertas de sincronización</span></div></div>
      </section>

      {analytics && <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">RESUMEN · ÚLTIMOS 30 DÍAS</span><h3>Rendimiento de tu cuenta</h3></div></div>
        <div className="ml-stats-row ml-analytics-grid">
          <div><strong>{analytics.orders}</strong><span>Órdenes registradas</span></div>
          <div><strong>{money(analytics.grossSales)}</strong><span>Ventas brutas</span></div>
          <div><strong>{money(analytics.supplierCosts)}</strong><span>Costo proveedor</span></div>
          <div><strong>{money(analytics.grossAfterSupplierCost)}</strong><span>Luego del costo proveedor</span></div>
        </div>
        <p className="ml-muted">{analytics.note}</p>
      </section>}
      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">ASISTENTE V E L O D R O P</span><h3>Recomendaciones operativas</h3></div></div>
        {insights.length ? <div className="ml-insights-list">{insights.map((item, index) => <article key={item.type + item.itemId + index}><strong>{item.title}</strong><p>{item.detail}</p></article>)}</div> : <p className="ml-empty">No hay alertas operativas por ahora. El asistente revisa stock, sincronizaciones, tareas de proveedores y productos disponibles.</p>}
        <p className="ml-footnote">Este asistente funciona con reglas locales y tus datos. No consume créditos ni usa una API de IA paga, y no publica ni paga órdenes por su cuenta.</p>
      </section>

      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">02 / CATÁLOGO</span><h3>Productos de proveedores</h3></div></div>
        <div className="ml-publish-config">
          <label className="ml-category-search">Buscar categoría por producto<input value={categoryQuery} onChange={(e) => setCategoryQuery(e.target.value)} placeholder="Ej. Auriculares bluetooth inalámbricos"/><button type="button" className="ml-secondary-button" disabled={!!busy || categoryQuery.trim().length < 3} onClick={() => void searchCategories()}>{busy === 'categories/suggest' ? 'Buscando…' : 'Buscar categoría'}</button></label>
          <label>Categoría MLA seleccionada<input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="Se completa al elegir una sugerencia"/></label>
          <label>Tipo de publicación<select value={listingTypeId} onChange={(e) => setListingTypeId(e.target.value)}><option value="gold_special">Clásica (gold_special)</option><option value="gold_pro">Premium (gold_pro)</option></select></label>
          <label className="ml-attributes-field">Atributos de categoría (JSON)<textarea rows={5} value={attributes} onChange={(e) => setAttributes(e.target.value)} placeholder='[{"id":"BRAND","value_name":"Marca"}]'/></label>
        </div>
        <div className="ml-profit-config">
          <label>Comisión ML estimada (%)<input type="number" min="0" max="100" step="0.1" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="Ingresá tu comisión real"/></label>
          <label>Envío estimado (ARS)<input type="number" min="0" step="0.01" value={shipping} onChange={(e) => setShipping(e.target.value)} placeholder="Costo a tu cargo"/></label>
          <label>Impuestos estimados (%)<input type="number" min="0" max="100" step="0.1" value={tax} onChange={(e) => setTax(e.target.value)}/></label>
          <label>Otros costos (ARS)<input type="number" min="0" step="0.01" value={fixed} onChange={(e) => setFixed(e.target.value)}/></label>
          <label>Margen objetivo (%)<input type="number" min="0" max="95" step="0.1" value={target} onChange={(e) => setTarget(e.target.value)}/></label>
        </div>
        {categorySuggestions.length > 0 && <div className="ml-category-suggestions">{categorySuggestions.map((item) => <button key={item.categoryId} type="button" onClick={() => chooseCategory(item)}><strong>{item.categoryName}</strong><span>{item.domainName} · {item.categoryId}</span></button>)}</div>}
        {candidates.length ? <div className="ml-product-list">{candidates.map((item) => <article className="ml-product-card" key={item.id}>
          {item.images[0]?.url ? <img src={item.images[0].url} alt="" loading="lazy"/> : <div className="ml-product-placeholder">VD</div>}
          <div className="ml-product-main"><strong>{item.name}</strong><span>{item.supplierName ?? 'Proveedor'} · SKU {item.sku ?? '—'}</span><small>Costo del proveedor: {money(item.supplierCost ?? 0)} · Stock: {item.stock} unidades</small><label className="ml-sale-price-field">Tu precio de venta (ARS)<input type="number" min="1" step="0.01" value={publishPrices[item.id] ?? ''} onChange={(e) => setPublishPrices((old) => ({ ...old, [item.id]: e.target.value }))} placeholder="Ingresá tu precio final"/></label></div>
          <div className="ml-product-actions"><strong>Definí tu precio</strong><button type="button" disabled={!!busy} onClick={() => void publish(item)}>{busy.endsWith('/publish') ? 'Publicando…' : 'Publicar'}</button><button type="button" className="ml-secondary-button" disabled={!!busy} onClick={() => void calculate(item)}>Calcular margen</button></div>
          {profit[item.id] && <div className="ml-profit-result"><span>Ganancia estimada <strong>{money(profit[item.id].netProfit)}</strong></span><span>Margen <strong>{profit[item.id].marginPercent}%</strong></span><span>Precio mínimo objetivo <strong>{profit[item.id].minimumPriceForTargetMargin !== null && profit[item.id].minimumPriceForTargetMargin !== undefined ? money(Number(profit[item.id].minimumPriceForTargetMargin)) : 'No calculable'}</strong></span></div>}
        </article>)}</div> : <p className="ml-empty">No hay productos disponibles para publicar. Sincronizá el catálogo de Dropsheable y verificá que tengan stock e imágenes.</p>}
      </section>

      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">03 / PUBLICACIONES</span><h3>Mercado Libre</h3></div></div>
        {listings.length ? <div className="ml-listing-list">{listings.map((item) => <article key={item.id} className="ml-listing-row"><div><strong>{item.product.name}</strong><span>{item.itemId} · {item.status}</span>{item.lastError && <small className="ml-error-text">{item.lastError}</small>}</div><div><strong>{money(item.price)}</strong><span>{item.availableQuantity} publicados</span></div><a href={`https://articulo.mercadolibre.com.ar/${item.itemId.replace('MLA', 'MLA-')}`} target="_blank" rel="noreferrer">Ver publicación ↗</a></article>)}</div> : <p className="ml-empty">Todavía no hay publicaciones vinculadas desde VeloDrop.</p>}
      </section>

      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">PREGUNTAS DE COMPRADORES</span><h3>Mensajes antes de la venta</h3></div></div>
        {questions.length ? <div className="ml-question-list">{questions.filter((item) => item.status === 'UNANSWERED' || !item.answer?.text).map((item) => <article key={item.id}>
          <div><strong>{item.text || 'Pregunta sin texto disponible'}</strong><span>Publicación {item.item_id} · {new Date(item.date_created).toLocaleString('es-AR')}</span></div>
          <textarea rows={2} value={questionReplies[item.id] ?? ''} onChange={(e) => setQuestionReplies((old) => ({ ...old, [item.id]: e.target.value }))} placeholder="Redactá una respuesta basada en la ficha real del producto…"/>
          <button type="button" disabled={!!busy} onClick={() => void answerBuyerQuestion(item)}>Enviar respuesta</button>
        </article>)}</div> : <p className="ml-empty">No hay preguntas pendientes o Mercado Libre no devolvió preguntas con los permisos actuales.</p>}
        <p className="ml-footnote">Las respuestas siempre requieren revisión y confirmación manual. VeloDrop no inventa datos sobre garantía, accesorios ni disponibilidad.</p>
      </section>

      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">POSVENTA</span><h3>Reclamos abiertos</h3></div></div>
        {claims.length ? <div className="ml-claim-list">{claims.map((item) => <article key={item.id}><strong>Reclamo #{item.id}</strong><span>{item.type} · {item.stage} · {item.reason_id}</span><small>Abierto: {new Date(item.date_created).toLocaleString('es-AR')} · Orden/recurso {item.resource_id}</small></article>)}</div> : <p className="ml-empty">No hay reclamos abiertos devueltos por Mercado Libre o faltan permisos para consultarlos.</p>}
      </section>

      <section className="ml-ops-section">
        <div className="ml-section-title"><div><span className="eyebrow">04 / CUMPLIMIENTO</span><h3>Pedidos para proveedores</h3></div></div>
        <p className="ml-muted">Las ventas notificadas por Mercado Libre se convierten en órdenes pendientes para gestionar con el proveedor. Hasta validar el endpoint de compra de Dropsheable, no se envían órdenes ni pagos automáticamente.</p>
        {fulfillments.length ? <div className="ml-fulfillment-list">{fulfillments.map((item) => <article className="ml-fulfillment-card" key={item.id}>
          <div className="ml-fulfillment-top"><div><strong>Orden ML #{item.marketplaceOrder.remoteOrderId}</strong><span>{item.supplier.name} · {money(item.cost)} costo proveedor</span></div><span className={`ml-fulfillment-status status-${item.status.toLowerCase()}`}>{statusLabel[item.status] ?? item.status}</span></div>
          <div className="ml-fulfillment-controls"><input value={tracking[item.id] ?? item.trackingNumber ?? ''} onChange={(e) => setTracking((old) => ({ ...old, [item.id]: e.target.value }))} placeholder="Número de seguimiento"/><select value={item.status} onChange={(e) => void updateFulfillment(item, e.target.value)} disabled={!!busy}>{['PENDING','PAYMENT_REQUIRED','PAID','PROCESSING','SHIPPED','DELIVERED','ISSUE','CANCELLED'].map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}</select></div>
        </article>)}</div> : <p className="ml-empty">Todavía no llegaron ventas de Mercado Libre para preparar pedidos de proveedor.</p>}
      </section>
      <p className="ml-footnote">VeloDrop no cobra una suscripción por estas herramientas. Las comisiones de Mercado Libre, el costo del producto, los envíos, impuestos y la infraestructura externa siguen siendo costos independientes.</p>
    </section>
  );
}

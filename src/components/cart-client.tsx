'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { clearCart, readCart, writeCart, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/catalog';

export default function CartClient() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'MERCADO_PAGO' | 'BANK_TRANSFER'>('MERCADO_PAGO');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const refresh = () => setItems(readCart());
    refresh();
    window.addEventListener('velodrop-cart-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => { window.removeEventListener('velodrop-cart-updated', refresh); window.removeEventListener('storage', refresh); };
  }, []);
  const total = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  function updateQuantity(productId: string, quantity: number) {
    const next = items.map((item) => item.productId === productId ? { ...item, quantity: Math.max(1, Math.min(20, item.stock, quantity)) } : item);
    writeCart(next); setItems(next);
  }
  function remove(productId: string) {
    const next = items.filter((item) => item.productId !== productId);
    writeCart(next); setItems(next);
  }
  async function checkout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage('');
    if (!items.length) return;
    setBusy(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
          customerEmail: email, customerName: name, customerPhone: phone || undefined, paymentMethod,
        }),
      });
      const data = await response.json();
      if (response.status === 401) { window.location.href = '/ingresar?next=%2Fcarrito'; return; }
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message ?? 'No se pudo crear la orden');
      clearCart(); setItems([]);
      setMessage(`Orden ${data.order?.orderNumber ?? ''} creada. Tu stock quedó reservado por 20 minutos. El pago todavía está pendiente de confirmación.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo completar la compra.');
    } finally { setBusy(false); }
  }

  return <section className="cart-page">
    <div className="cart-heading"><span className="market-kicker">TU COMPRA</span><h1>Carrito</h1><p>Revisá los productos antes de continuar.</p></div>
    {!items.length ? <div className="cart-empty"><h2>Tu carrito está vacío</h2><p>Explorá el catálogo y agregá los productos que te interesan.</p><Link href="/catalogo" className="market-primary-button">Explorar productos →</Link></div> :
      <div className="cart-layout"><div className="cart-items">{items.map((item) => <article className="cart-item" key={item.productId}>
        {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <div className="cart-item-placeholder">V.</div>}
        <div className="cart-item-info"><Link href={`/producto/${encodeURIComponent(item.slug)}`}>{item.name}</Link><span>{formatPrice(item.price, item.currency)}</span><small>{item.stock} disponibles según la última consulta</small></div>
        <div className="cart-item-controls"><label>Cantidad <input type="number" min="1" max={Math.min(20,item.stock)} value={item.quantity} onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}/></label><button type="button" onClick={() => remove(item.productId)}>Quitar</button></div>
      </article>)}</div>
      <form className="cart-checkout" onSubmit={checkout}><h2>Resumen de compra</h2><div className="cart-total"><span>Subtotal estimado</span><strong>{formatPrice(total, items[0]?.currency ?? 'ARS')}</strong></div><p>El precio y el stock definitivos se verifican nuevamente en el servidor al crear la orden.</p>
        <label>Nombre y apellido<input required minLength={2} maxLength={120} value={name} onChange={(e)=>setName(e.target.value)}/></label>
        <label>Email<input required type="email" value={email} onChange={(e)=>setEmail(e.target.value)}/></label>
        <label>Teléfono (opcional)<input value={phone} onChange={(e)=>setPhone(e.target.value)}/></label>
        <label>Medio de pago<select value={paymentMethod} onChange={(e)=>setPaymentMethod(e.target.value as typeof paymentMethod)}><option value="MERCADO_PAGO">Mercado Pago (pendiente de integración)</option><option value="BANK_TRANSFER">Transferencia bancaria (pendiente de instrucciones)</option></select></label>
        <button className="market-primary-button" disabled={busy}>{busy ? 'Procesando…' : 'Crear orden y reservar stock'}</button>
        {message && <p className="cart-message" role="status">{message}</p>}
      </form></div>}
  </section>;
}

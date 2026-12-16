'use client';

import { useState } from 'react';
import { addCartItem } from '@/lib/cart';

type Props = {
  product: { id: string; slug: string; name: string; price: string | number; currency: string; stock: number; imageUrl?: string | null };
  className?: string;
};

export default function AddToCartButton({ product, className = '' }: Props) {
  const [added, setAdded] = useState(false);
  const disabled = product.stock <= 0;
  function add() {
    addCartItem({
      productId: product.id, slug: product.slug, name: product.name,
      price: Number(product.price), currency: product.currency,
      stock: product.stock, imageUrl: product.imageUrl ?? null,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }
  return <button type="button" className={className} onClick={add} disabled={disabled}>
    {disabled ? 'Sin stock' : added ? 'Agregado ✓' : 'Agregar al carrito'}
  </button>;
}

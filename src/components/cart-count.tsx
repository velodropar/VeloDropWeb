'use client';

import { useEffect, useState } from 'react';
import { readCart } from '@/lib/cart';

export default function CartCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const update = () => setCount(readCart().reduce((total, item) => total + item.quantity, 0));
    update();
    window.addEventListener('velodrop-cart-updated', update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener('velodrop-cart-updated', update); window.removeEventListener('storage', update); };
  }, []);
  return <span className="market-cart-count" aria-label={`${count} productos en el carrito`}>{count}</span>;
}

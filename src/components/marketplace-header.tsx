import Link from 'next/link';
import CartCount from '@/components/cart-count';

export default function MarketplaceHeader({ query = '' }: { query?: string }) {
  return (
    <>
      <div className="market-topline">VELODROP ARGENTINA <span>·</span> Encontrá lo que buscás, fácil y seguro</div>
      <header className="market-header">
        <Link href="/" className="market-logo" aria-label="VeloDrop inicio">velo<span>drop</span><i>.</i></Link>
        <form className="market-search" action="/catalogo" role="search">
          <input name="q" type="search" defaultValue={query} placeholder="Buscar productos, categorías y marcas…" aria-label="Buscar productos" maxLength={120} />
          <button type="submit" aria-label="Buscar">⌕</button>
        </form>
        <nav className="market-actions" aria-label="Cuenta y compras">
          <Link href="/mi-cuenta">Mi cuenta</Link>
          <Link href="/crear-cuenta">Crear cuenta</Link>
          <Link className="market-cart" href="/carrito">Carrito <CartCount /></Link>
        </nav>
      </header>
    </>
  );
}

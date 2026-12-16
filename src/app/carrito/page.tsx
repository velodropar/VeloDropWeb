import MarketplaceHeader from '@/components/marketplace-header';
import CartClient from '@/components/cart-client';

export const metadata = { title: 'Tu carrito | VeloDrop', description: 'Revisá tus productos y prepará tu compra en VeloDrop.' };

export default function CartPage() {
  return <main className="marketplace"><MarketplaceHeader/><CartClient/><footer className="market-footer"><a href="/" className="market-logo">velo<span>drop</span><i>.</i></a><span>© {new Date().getFullYear()} VeloDrop Argentina</span><a href="/catalogo">Seguir comprando</a></footer></main>;
}

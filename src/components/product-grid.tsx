import Link from 'next/link';
import type { CatalogProduct } from '@/lib/catalog';
import { formatPrice } from '@/lib/catalog';
import AddToCartButton from '@/components/add-to-cart-button';

export default function ProductGrid({ products }: { products: CatalogProduct[] }) {
  if (!products.length) return <div className="market-empty"><span className="market-empty-icon">⌕</span><h2>Todavía no encontramos productos</h2><p>Probá con otra búsqueda o volvé a explorar todas las categorías.</p><Link href="/catalogo">Ver todo el catálogo</Link></div>;
  return <div className="market-product-grid">
    {products.map((product) => <article className="market-product-card" key={product.id}>
      <Link href={`/producto/${encodeURIComponent(product.slug)}`} className="market-product-link">
        <div className="market-product-photo">
          {product.images[0]?.url ? <img src={product.images[0].url} alt={product.images[0].alt ?? product.name} loading="lazy" /> : <div className="market-no-photo">V<span>.</span></div>}
          {product.featured && <span className="market-featured">DESTACADO</span>}
        </div>
        <div className="market-product-content">
          {product.category?.name && <span className="market-product-category">{product.category.name}</span>}
          <h3>{product.name}</h3>
          <div className="market-product-price">{formatPrice(product.price, product.currency)}</div>
          {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && <div className="market-old-price">{formatPrice(product.compareAtPrice, product.currency)}</div>}
          <p className={product.stock > 0 ? 'market-stock' : 'market-stock market-stock-out'}>{product.stock > 0 ? 'Stock disponible' : 'Sin stock por el momento'}</p>
          <span className="market-view-product">Ver publicación <b>→</b></span>
        </div>
      </Link>
      <AddToCartButton className="market-add-cart" product={{ id: product.id, slug: product.slug, name: product.name, price: product.price, currency: product.currency, stock: product.stock, imageUrl: product.images[0]?.url }} />
    </article>)}
  </div>;
}

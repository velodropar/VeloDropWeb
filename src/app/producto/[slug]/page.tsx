import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import AddToCartButton from '@/components/add-to-cart-button';

type Product = {
  id: string; name: string; slug: string; description: string | null;
  shortDescription: string | null; price: string | number; compareAtPrice: string | number | null;
  currency: string; stock: number; images: { id: string; url: string; alt: string | null }[];
  category: { name: string; slug: string } | null;
};
const apiBase = process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';
const money = (value: string | number, currency: string) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency }).format(Number(value));

async function loadProduct(slug: string): Promise<Product | null> {
  try {
    const response = await fetch(`${apiBase}/catalog/products/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
    if (!response.ok) return null;
    return await response.json() as Product;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) return { title: 'Producto no encontrado | VeloDrop' };
  return {
    title: `${product.name} | VeloDrop`,
    description: product.shortDescription ?? product.description ?? `Descubrí ${product.name} en VeloDrop.`,
    openGraph: { title: `${product.name} | VeloDrop`, images: product.images[0]?.url ? [product.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();
  const image = product.images[0];
  return (
    <main className="product-page">
      <header className="product-header"><a href="/" className="wordmark">velo<span>drop</span><i>.</i></a><a href="/carrito" className="cart-link">Mi carrito <span>↗</span></a></header>
      <div className="product-breadcrumb"><a href="/">Inicio</a><span>/</span>{product.category?.name ?? 'Producto'}<span>/</span><b>{product.name}</b></div>
      <section className="product-detail">
        <div className="detail-image">{image ? <img src={image.url} alt={image.alt ?? product.name} /> : <div className="detail-placeholder">V<span>.</span></div>}<span className="detail-image-tag">SELECCIÓN VELODROP</span></div>
        <div className="detail-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> {product.category?.name ?? 'DESCUBRÍ VELODROP'}</div>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.shortDescription ?? product.description ?? 'Un producto seleccionado para acompañarte todos los días.'}</p>
          <div className="detail-price">{money(product.price, product.currency)}{product.compareAtPrice && <del>{money(product.compareAtPrice, product.currency)}</del>}</div>
          <div className="detail-stock"><span className={product.stock > 0 ? 'stock-dot' : 'stock-dot stock-dot-off'} />{product.stock > 0 ? 'Disponible para comprar' : 'Sin disponibilidad por el momento'}</div>
          <div className="detail-buy-note">{product.stock > 0 ? 'Agregalo al carrito. El stock y el precio se verifican nuevamente al confirmar la orden.' : 'Volvé pronto para consultar la disponibilidad.'}</div>
          <AddToCartButton className="detail-add-cart" product={{ id: product.id, slug: product.slug, name: product.name, price: product.price, currency: product.currency, stock: product.stock, imageUrl: image?.url }} />
          <a href="/" className="detail-back">← Seguir explorando</a>
          <div className="detail-benefits"><div><b>01</b><span>Pagos confiables</span></div><div><b>02</b><span>Atención inteligente</span></div><div><b>03</b><span>Compra simple</span></div></div>
        </div>
      </section>
      <footer className="site-footer"><a href="/" className="wordmark">velo<span>drop</span><i>.</i></a><p>Descubrí algo mejor.</p><span>© {new Date().getFullYear()} VELODROP</span></footer>
    </main>
  );
}

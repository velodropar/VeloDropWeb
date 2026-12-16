import dynamic from 'next/dynamic';

type Product = {
  id: string; name: string; slug: string; shortDescription: string | null;
  price: string | number; compareAtPrice: string | number | null; currency: string;
  stock: number; images: { url: string; alt: string | null }[];
  category: { name: string; slug: string } | null;
};
type CatalogResponse = { items: Product[]; pagination?: { total: number } };

const HeroScene = dynamic(() => import('@/components/hero-scene'), {
  ssr: false,
  loading: () => <div className="hero-scene hero-scene-loading"><div className="loading-orb" /></div>,
});
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${apiBase}/catalog/products?limit=8`, { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const data = await response.json() as CatalogResponse;
    return data.items ?? [];
  } catch {
    return [];
  }
}

const categories = [
  { name: 'Tecnología', number: '01', note: 'Ideas que conectan' },
  { name: 'Hogar', number: '02', note: 'Espacios con intención' },
  { name: 'Moda', number: '03', note: 'Tu estilo, tus reglas' },
  { name: 'Deportes', number: '04', note: 'En movimiento' },
  { name: 'Belleza', number: '05', note: 'Detalles que inspiran' },
  { name: 'Accesorios', number: '06', note: 'El toque final' },
];
const money = (value: string | number, currency: string) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency }).format(Number(value));

export default async function HomePage() {
  const products = await getProducts();
  return (
    <main className="site-shell">
      <div className="announcement"><span>LANZAMIENTO</span> Una nueva experiencia de compra llegó. <a href="#destacados">Descubrila <span aria-hidden="true">↗</span></a></div>
      <header className="site-header">
        <a href="/" className="wordmark" aria-label="VeloDrop inicio">velo<span>drop</span><i>.</i></a>
        <nav className="desktop-nav" aria-label="Navegación principal">
          <a href="#categorias">Categorías</a><a href="#destacados">Colección</a><a href="#experiencia">Nuestra experiencia</a>
        </nav>
        <div className="header-actions"><a className="account-link" href="/ingresar">Ingresar</a><a className="cart-link" href="/carrito">Mi carrito <span>↗</span></a></div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> EL MARKETPLACE QUE VA CON VOS</div>
          <h1>Descubrí.<br /><em>Elegí.</em> Viví mejor.</h1>
          <p className="hero-description">Una selección pensada para vos. Encontrá tecnología, diseño y esos detalles que hacen la diferencia, en un solo lugar.</p>
          <div className="hero-actions"><a className="button-primary" href="#destacados">Explorar tienda <span>↗</span></a><a className="text-link" href="#categorias">Conocé las categorías <span>↓</span></a></div>
          <div className="hero-proof"><div className="proof-line" /><p>COMPRAR BIEN<br /><strong>SE SIENTE BIEN.</strong></p><span>01 / 03</span></div>
        </div>
        <div className="hero-visual"><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><HeroScene /><div className="visual-caption"><span>01 — VELODROP OBJECT</span><span>DISEÑADO PARA DESCUBRIR</span></div></div>
        <div className="hero-index">VD<span> / </span>001</div>
      </section>

      <section className="trust-strip" id="experiencia"><div><span className="trust-icon">✳</span><p><b>Compra simple</b><small>Todo claro, en cada paso.</small></p></div><div><span className="trust-icon">◇</span><p><b>Pagos confiables</b><small>Mercado Pago y transferencia.</small></p></div><div><span className="trust-icon">↗</span><p><b>Atención inteligente</b><small>Estamos para ayudarte.</small></p></div><div className="trust-note">BUENAS ELECCIONES.<br /><b>MEJORES EXPERIENCIAS.</b></div></section>

      <section id="categorias" className="category-section section-wrap">
        <div className="section-heading"><div><div className="eyebrow">EXPLORÁ A TU MANERA</div><h2>Un mundo de <em>posibilidades.</em></h2></div><p>Encontrá lo que necesitás.<br />Y también lo que no sabías.</p></div>
        <div className="category-grid">{categories.map((category, index) => <a className="category-card" href="#destacados" key={category.number}><span className="category-number">{category.number} / 06</span><span className="category-symbol">{['⌘','⌂','◈','↗','✳','✧'][index]}</span><span className="category-name">{category.name}</span><span className="category-note">{category.note}</span><span className="category-arrow">↗</span></a>)}</div>
      </section>

      <section id="destacados" className="products-section">
        <div className="section-wrap"><div className="section-heading"><div><div className="eyebrow">SELECCIÓN VELODROP</div><h2>Elegidos para <em>vos.</em></h2></div><span className="section-side-note">CALIDAD · DISEÑO · DESCUBRIMIENTO</span></div>
          {products.length > 0 ? <div className="product-grid">{products.map((product, index) => <a className="product-card" key={product.id} href={`/producto/${product.slug}`}><div className="product-image">{product.images[0]?.url ? <img src={product.images[0].url} alt={product.images[0].alt ?? product.name} /> : <div className="product-placeholder">V<span>.</span></div>}<span className="product-index">0{index + 1}</span><span className="product-quick">Ver producto ↗</span></div><div className="product-info"><div><h3>{product.name}</h3><p>{product.category?.name ?? 'Selección VeloDrop'}</p></div><strong>{money(product.price, product.currency)}</strong></div></a>)}</div> : <div className="catalog-empty"><div className="empty-mark">V<span>.</span></div><div><div className="eyebrow">MUY PRONTO</div><h3>Estamos preparando algo bueno.</h3><p>Los productos van a aparecer acá automáticamente cuando el catálogo esté conectado.</p></div></div>}
        </div>
      </section>

      <section className="closing-section section-wrap"><div className="closing-card"><div className="eyebrow">TU PRÓXIMO DESCUBRIMIENTO EMPIEZA ACÁ</div><h2>Menos vueltas.<br /><em>Más cosas buenas.</em></h2><a className="button-primary" href="#destacados">Entrar a VeloDrop <span>↗</span></a><div className="closing-watermark">V.</div></div></section>
      <footer className="site-footer"><a href="/" className="wordmark">velo<span>drop</span><i>.</i></a><p>Descubrí algo mejor.</p><span>© {new Date().getFullYear()} VELODROP</span></footer>
    </main>
  );
}

import Link from 'next/link';
import MarketplaceHeader from '@/components/marketplace-header';
import ProductGrid from '@/components/product-grid';
import { getCatalogCategories, getCatalogProducts } from '@/lib/catalog';

export const metadata = { title: 'VeloDrop | Comprá online productos para todos los días', description: 'Explorá el catálogo de VeloDrop: buscá productos, compará precios y descubrí nuevas oportunidades.' };

export default async function HomePage() {
  const [catalog, categories] = await Promise.all([getCatalogProducts({ limit: 12 }), getCatalogCategories()]);
  return <main className="marketplace">
    <MarketplaceHeader />
    <section className="market-hero">
      <div className="market-hero-copy"><span className="market-kicker">TU PRÓXIMO DESCUBRIMIENTO</span><h1>Encontrá eso que <em>estabas buscando.</em></h1><p>Explorá productos de distintas categorías, conocé sus detalles y elegí lo que va con vos.</p><Link href="/catalogo" className="market-primary-button">Explorar todos los productos <span>→</span></Link></div>
      <div className="market-hero-art" aria-hidden="true"><div className="market-art-ring ring-a"/><div className="market-art-ring ring-b"/><div className="market-art-core">V<span>.</span></div><span className="market-art-label">VELODROP / MARKETPLACE</span></div>
    </section>
    <section className="market-benefits" aria-label="Beneficios"><div><b>Compra simple</b><span>Encontrá lo que necesitás</span></div><div><b>Pagos confiables</b><span>Opciones seguras al finalizar</span></div><div><b>Atención cercana</b><span>Estamos para ayudarte</span></div></section>
    <section className="market-section"><div className="market-section-heading"><div><span className="market-kicker">EXPLORÁ POR RUBRO</span><h2>Categorías</h2></div><Link href="/catalogo">Ver catálogo completo →</Link></div>
      {categories.length ? <div className="market-category-list">{categories.map((category) => <Link href={`/catalogo?category=${encodeURIComponent(category.slug)}`} key={category.id}><span className="market-category-symbol">{category.name.slice(0,1).toUpperCase()}</span><b>{category.name}</b><span>Explorar →</span></Link>)}</div> : <p className="market-muted">Las categorías aparecerán al conectar el catálogo.</p>}
    </section>
    <section className="market-section market-featured-section"><div className="market-section-heading"><div><span className="market-kicker">PRODUCTOS DEL CATÁLOGO</span><h2>Descubrí productos</h2><p>{catalog.pagination.total ? `${catalog.pagination.total} publicaciones disponibles` : 'Nuevas publicaciones aparecerán acá cuando se sincronicen los proveedores.'}</p></div><Link href="/catalogo">Ver todos →</Link></div><ProductGrid products={catalog.items}/></section>
    <section className="market-sell-banner"><div><span className="market-kicker">VELODROP</span><h2>Comprar online,<br/><em>más simple.</em></h2><p>Buscá, compará y encontrá tu próximo producto.</p></div><Link href="/catalogo" className="market-primary-button">Ir a la tienda <span>→</span></Link></section>
    <footer className="market-footer"><Link href="/" className="market-logo">velo<span>drop</span><i>.</i></Link><span>© {new Date().getFullYear()} VeloDrop Argentina</span><Link href="/mi-cuenta">Mi cuenta</Link></footer>
  </main>;
}

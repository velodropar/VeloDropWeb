import Link from 'next/link';
import MarketplaceHeader from '@/components/marketplace-header';
import ProductGrid from '@/components/product-grid';
import { getCatalogCategories, getCatalogProducts } from '@/lib/catalog';

export const metadata = {
  title: 'VeloDrop | Tu marketplace, más simple',
  description: 'Explorá productos, encontrá oportunidades y comprá de forma simple en VeloDrop Argentina.',
};

export default async function HomePage() {
  const [catalog, categories] = await Promise.all([
    getCatalogProducts({ limit: 8 }),
    getCatalogCategories(),
  ]);

  return (
    <main className="marketplace">
      <MarketplaceHeader />
      <section className="market-hero">
        <div className="market-hero-copy">
          <span className="market-kicker">DESCUBRÍ VELODROP</span>
          <h1>Todo lo que buscás. <em>En un solo lugar.</em></h1>
          <p>Explorá productos, compará opciones y encontrá eso que necesitás. Una experiencia de compra clara, simple y pensada para vos.</p>
          <Link href="/catalogo" className="market-primary-button">Explorar el catálogo <span>→</span></Link>
          <div className="market-hero-proof"><span className="market-proof-dot" /> Catálogo en actualización continua <span>·</span> VeloDrop Argentina</div>
        </div>
        <div className="market-hero-art" aria-hidden="true">
          <div className="market-art-ring ring-a" />
          <div className="market-art-ring ring-b" />
          <div className="market-art-core">V<span>.</span></div>
          <span className="market-art-label">VELODROP / MARKETPLACE</span>
          <div className="market-art-chip"><b>V.</b><span>Descubrí algo nuevo<small>Una tienda. Muchas posibilidades.</small></span></div>
        </div>
      </section>

      <section className="market-benefits" aria-label="Experiencia VeloDrop">
        <div><b>Exploración simple</b><span>Encontrá productos sin vueltas</span></div>
        <div><b>Información clara</b><span>Precios y disponibilidad visibles</span></div>
        <div><b>Compra protegida</b><span>Validación de stock al confirmar</span></div>
      </section>

      <section className="market-section">
        <div className="market-section-heading">
          <div><span className="market-kicker">ENCONTRÁ TU PRÓXIMO FAVORITO</span><h2>Explorá por categorías</h2></div>
          <Link href="/catalogo">Ver todas <span>→</span></Link>
        </div>
        {categories.length ? (
          <div className="market-category-list">
            {categories.slice(0, 12).map((category, index) => (
              <Link href={`/catalogo?category=${encodeURIComponent(category.slug)}`} key={category.id}>
                <span className="market-category-symbol">{String(index + 1).padStart(2, '0')}</span>
                <b>{category.name}</b>
                <span>Ver productos <i>↗</i></span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="market-category-empty"><b>Estamos preparando las categorías.</b><span>Cuando se conecte el catálogo, vas a poder explorar todos los rubros desde acá.</span></div>
        )}
      </section>

      <section className="market-section market-featured-section">
        <div className="market-section-heading">
          <div><span className="market-kicker">SELECCIÓN VELODROP</span><h2>Productos para descubrir</h2><p>{catalog.pagination.total ? `${catalog.pagination.total} productos disponibles en el catálogo` : 'El catálogo se mostrará acá cuando el backend esté conectado.'}</p></div>
          <Link href="/catalogo">Ir al catálogo <span>→</span></Link>
        </div>
        <ProductGrid products={catalog.items} />
      </section>

      <section className="market-how">
        <div><span className="market-kicker">ASÍ DE FÁCIL</span><h2>De buscar a comprar,<br/><em>sin complicaciones.</em></h2></div>
        <div className="market-how-steps">
          <article><span>01</span><b>Explorá</b><p>Buscá por nombre o recorré las categorías.</p></article>
          <article><span>02</span><b>Elegí</b><p>Revisá detalles, precio y disponibilidad.</p></article>
          <article><span>03</span><b>Confirmá</b><p>Agregá al carrito y completá tus datos.</p></article>
        </div>
      </section>

      <section className="market-sell-banner">
        <div><span className="market-kicker">TU PRÓXIMA COMPRA EMPIEZA ACÁ</span><h2>Encontrá algo que<br/><em>te encante.</em></h2><p>Entrá al catálogo y descubrí todo lo que VeloDrop tiene para ofrecer.</p></div>
        <Link href="/catalogo" className="market-primary-button">Descubrir productos <span>→</span></Link>
      </section>

      <footer className="market-footer">
        <Link href="/" className="market-logo">velo<span>drop</span><i>.</i></Link>
        <span>© {new Date().getFullYear()} VeloDrop Argentina</span>
        <div><Link href="/catalogo">Catálogo</Link><Link href="/mi-cuenta">Mi cuenta</Link><Link href="/carrito">Carrito</Link></div>
      </footer>
    </main>
  );
}

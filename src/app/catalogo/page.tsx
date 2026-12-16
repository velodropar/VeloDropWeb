import Link from 'next/link';
import MarketplaceHeader from '@/components/marketplace-header';
import ProductGrid from '@/components/product-grid';
import { getCatalogCategories, getCatalogProducts } from '@/lib/catalog';

type SearchParams = { q?: string; category?: string; page?: string };
export const metadata = { title: 'Catálogo de productos', description: 'Buscá y explorá el catálogo completo de VeloDrop Argentina.' };

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = (params.q ?? '').trim().slice(0, 120);
  const category = (params.category ?? '').trim().slice(0, 100);
  const page = Math.max(1, Math.min(10000, Number.parseInt(params.page ?? '1', 10) || 1));
  const [catalog, categories] = await Promise.all([getCatalogProducts({ q: query, category, page, limit: 24 }), getCatalogCategories()]);
  const selectedCategory = categories.find((item) => item.slug === category);
  const pagination = catalog.pagination;
  const pageUrl = (nextPage: number) => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (category) next.set('category', category);
    next.set('page', String(nextPage));
    return `/catalogo?${next.toString()}`;
  };
  const categoryUrl = (slug?: string) => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (slug) next.set('category', slug);
    const suffix = next.toString();
    return suffix ? `/catalogo?${suffix}` : '/catalogo';
  };

  return (
    <main className="marketplace">
      <MarketplaceHeader query={query} />
      <div className="market-catalog-layout">
        <aside className="market-sidebar" aria-label="Filtrar por departamento">
          <h2>Departamentos</h2>
          <Link className={!category ? 'market-filter-active' : ''} aria-current={!category ? 'page' : undefined} href={categoryUrl()}>Todos los productos</Link>
          {categories.map((item) => (
            <Link
              className={category === item.slug ? 'market-filter-active' : ''}
              aria-current={category === item.slug ? 'page' : undefined}
              href={categoryUrl(item.slug)}
              key={item.id}
            >{item.name}</Link>
          ))}
        </aside>
        <section className="market-catalog-main" aria-label="Resultados del catálogo">
          <div className="market-catalog-title">
            <div>
              <span className="market-kicker">CATÁLOGO VELODROP</span>
              <h1>{query ? `Resultados para “${query}”` : selectedCategory?.name ?? 'Todos los productos'}</h1>
              <p>{pagination.total} publicaciones encontradas</p>
            </div>
          </div>
          <ProductGrid products={catalog.items} />
          {pagination.pages > 1 && (
            <nav className="market-pagination" aria-label="Paginación">
              {page > 1 && <Link href={pageUrl(page - 1)}>← Anterior</Link>}
              <span>Página {page} de {pagination.pages}</span>
              {page < pagination.pages && <Link href={pageUrl(page + 1)}>Siguiente →</Link>}
            </nav>
          )}
        </section>
      </div>
      <footer className="market-footer">
        <Link href="/" className="market-logo">velo<span>drop</span><i>.</i></Link>
        <span>© {new Date().getFullYear()} VeloDrop Argentina</span>
        <Link href="/mi-cuenta">Mi cuenta</Link>
      </footer>
    </main>
  );
}

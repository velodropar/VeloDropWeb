type Product = {
  id: string; name: string; slug: string; shortDescription: string | null;
  price: string | number; compareAtPrice: string | number | null; currency: string;
  stock: number; featured: boolean; images: { url: string; alt: string | null }[];
  category: { name: string; slug: string } | null;
};
type CatalogResponse = { items: Product[]; pagination: { total: number } };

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
const categories = ['Tecnología', 'Hogar', 'Moda', 'Deportes', 'Belleza', 'Accesorios'];
const money = (value: string | number, currency: string) => new Intl.NumberFormat('es-AR', { style: 'currency', currency }).format(Number(value));

export default async function HomePage() {
  const products = await getProducts();
  return <main className="min-h-screen overflow-hidden bg-[#080b12] text-white">
    <div className="bg-[#b8ff5c] px-4 py-2 text-center text-xs font-bold tracking-wide text-[#10150b]">VELODROP · COMPRÁ MEJOR, DESCUBRÍ MÁS</div>
    <header className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-6">
      <a href="/" className="text-2xl font-extrabold tracking-tight">velo<span className="text-[#b8ff5c]">drop.</span></a>
      <nav className="hidden gap-7 text-sm text-slate-300 md:flex"><a href="#categorias">Categorías</a><a href="#destacados">Productos</a><a href="/como-comprar">Cómo comprar</a></nav>
      <div className="flex items-center gap-3"><a href="/ingresar" className="hidden text-sm text-slate-300 sm:block">Ingresar</a><a href="/carrito" className="rounded-full bg-[#b8ff5c] px-5 py-2.5 text-sm font-bold text-[#10150b]">Mi carrito</a></div>
    </header>
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-14 md:grid-cols-2 md:pt-20">
      <div><div className="mb-6 inline-flex rounded-full border border-[#b8ff5c]/30 bg-[#b8ff5c]/10 px-4 py-2 text-xs font-semibold text-[#caff8a]">✦ EL MARKETPLACE QUE SE MUEVE CON VOS</div>
        <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.04] tracking-[-.055em] sm:text-7xl">Encontrá eso que <span className="text-[#b8ff5c]">estabas buscando.</span></h1>
        <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">Tecnología, hogar y mucho más. Descubrí productos seleccionados en una experiencia de compra simple y segura.</p>
        <div className="mt-9 flex flex-wrap gap-3"><a href="#destacados" className="rounded-full bg-[#b8ff5c] px-7 py-4 font-bold text-[#10150b]">Explorar productos ↗</a><a href="#categorias" className="rounded-full border border-white/15 px-7 py-4 font-semibold">Ver categorías</a></div>
        <div className="mt-12 flex flex-wrap gap-8 text-xs text-slate-500"><span><b className="block text-xl text-white">Compra simple</b>En pocos pasos</span><span><b className="block text-xl text-white">Pago seguro</b>Mercado Pago o transferencia</span><span><b className="block text-xl text-white">Atención inteligente</b>Cuando la necesitás</span></div>
      </div>
      <div className="relative flex min-h-[360px] items-center justify-center"><div className="absolute h-80 w-80 rounded-full bg-[#b8ff5c]/10 blur-[90px]"/><div className="relative flex h-72 w-72 rotate-[-8deg] items-center justify-center rounded-[3rem] border border-white/15 bg-gradient-to-br from-[#273344] via-[#141e2b] to-[#0c111a] shadow-2xl"><div className="text-center"><div className="mx-auto mb-5 flex h-28 w-28 items-center justify-center rounded-[2rem] bg-[#b8ff5c] text-6xl font-black text-[#10150b]">V</div><div className="text-3xl font-extrabold">VELODROP</div><div className="mt-2 text-xs tracking-[.35em] text-[#b8ff5c]">SHOP SMARTER</div></div></div></div>
    </section>
    <section id="categorias" className="mx-auto max-w-7xl px-6 py-16"><p className="text-xs font-bold uppercase tracking-[.25em] text-[#b8ff5c]">Explorá a tu manera</p><h2 className="mb-8 mt-3 text-3xl font-bold">Categorías para descubrir</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{categories.map((category,index)=><a key={category} href={`/categoria/${index}`} className="rounded-2xl border border-white/10 bg-[#101622] p-5 transition hover:-translate-y-1 hover:border-[#b8ff5c]/50"><span className="mb-5 block text-2xl text-[#b8ff5c]">{['⌘','⌂','◇','↗','✳','✦'][index]}</span><span className="font-semibold">{category}</span><span className="mt-2 block text-xs text-slate-500">Explorar →</span></a>)}</div></section>
    <section id="destacados" className="mx-auto max-w-7xl px-6 py-16"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.25em] text-[#b8ff5c]">Selección VeloDrop</p><h2 className="mt-3 text-3xl font-bold">Productos destacados</h2></div>
      {products.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{products.map(product=><a key={product.id} href={`/producto/${product.slug}`} className="overflow-hidden rounded-2xl border border-white/10 bg-[#101622] transition hover:-translate-y-1 hover:border-[#b8ff5c]/40"><div className="aspect-square bg-[#182231]">{product.images[0]?.url ? <img src={product.images[0].url} alt={product.images[0].alt ?? product.name} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-4xl text-[#b8ff5c]">V.</div>}</div><div className="p-4"><p className="line-clamp-2 min-h-10 text-sm font-semibold">{product.name}</p><p className="mt-3 text-lg font-bold text-[#b8ff5c]">{money(product.price, product.currency)}</p>{product.compareAtPrice && <p className="text-xs text-slate-500 line-through">{money(product.compareAtPrice, product.currency)}</p>}<p className="mt-2 text-xs text-slate-500">{product.stock > 0 ? 'Disponible' : 'Consultar disponibilidad'}</p></div></a>)}</div> : <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#141e2b] to-[#0d121b] p-8 md:p-12"><h3 className="text-2xl font-bold">Estamos preparando el catálogo</h3><p className="mt-4 max-w-2xl leading-7 text-slate-400">Los productos aparecerán aquí automáticamente cuando se conecte el catálogo del sistema central.</p></div>}
    </section>
    <footer className="border-t border-white/10 px-6 py-10 text-center text-sm text-slate-500">© {new Date().getFullYear()} VeloDrop · Comprá con confianza.</footer>
  </main>;
}

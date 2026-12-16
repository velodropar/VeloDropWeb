import { notFound } from 'next/navigation';

type Product = {
  id: string; name: string; slug: string; description: string | null;
  shortDescription: string | null; price: string | number; compareAtPrice: string | number | null;
  currency: string; stock: number; images: { id: string; url: string; alt: string | null }[];
  category: { name: string; slug: string } | null;
};
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';
const money = (value: string | number, currency: string) => new Intl.NumberFormat('es-AR', { style: 'currency', currency }).format(Number(value));

async function loadProduct(slug: string): Promise<Product | null> {
  try {
    const response = await fetch(`${apiBase}/catalog/products/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
    if (response.status === 404) return null;
    if (!response.ok) return null;
    return await response.json() as Product;
  } catch { return null; }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();
  const image = product.images[0];
  return <main className="min-h-screen bg-[#080b12] text-white">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6"><a href="/" className="text-2xl font-extrabold">velo<span className="text-[#b8ff5c]">drop.</span></a><a href="/carrito" className="rounded-full bg-[#b8ff5c] px-5 py-2.5 text-sm font-bold text-[#10150b]">Mi carrito</a></header>
    <div className="mx-auto max-w-7xl px-6 py-8"><a href="/" className="text-sm text-slate-400 hover:text-white">← Volver a la tienda</a><div className="mt-8 grid gap-10 md:grid-cols-2">
      <div className="aspect-square overflow-hidden rounded-3xl border border-white/10 bg-[#101622]">{image ? <img src={image.url} alt={image.alt ?? product.name} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-7xl font-black text-[#b8ff5c]">V.</div>}</div>
      <div className="py-4">{product.category && <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b8ff5c]">{product.category.name}</p>}<h1 className="mt-4 text-4xl font-extrabold tracking-tight">{product.name}</h1><p className="mt-4 text-lg leading-8 text-slate-400">{product.shortDescription ?? product.description}</p><p className="mt-8 text-3xl font-bold text-[#b8ff5c]">{money(product.price, product.currency)}</p>{product.compareAtPrice && <p className="mt-1 text-sm text-slate-500 line-through">{money(product.compareAtPrice, product.currency)}</p>}<p className="mt-5 text-sm text-slate-400">{product.stock > 0 ? `Disponible · ${product.stock} unidades` : 'Consultar disponibilidad'}</p><div className="mt-8 rounded-full border border-white/15 px-7 py-4 text-center text-sm font-semibold text-slate-300">{product.stock > 0 ? "Compra online disponible próximamente" : "Producto sin disponibilidad"}</div><p className="mt-4 text-xs leading-6 text-slate-500">Los pagos y la confirmación del pedido se procesarán de forma segura durante el checkout.</p></div>
    </div></div>
  </main>;
}

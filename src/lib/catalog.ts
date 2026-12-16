export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description?: string | null;
  price: string | number;
  compareAtPrice: string | number | null;
  currency: string;
  stock: number;
  featured?: boolean;
  images: { id?: string; url: string; alt: string | null }[];
  category: { name: string; slug: string } | null;
};
export type CatalogCategory = { id: string; name: string; slug: string; imageUrl?: string | null };
export type CatalogResult = { items: CatalogProduct[]; pagination: { page: number; limit: number; total: number; pages: number } };

const API_BASE = (process.env.API_INTERNAL_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/$/, '');
const REVALIDATE_SECONDS = 60;

export async function getCatalogProducts(input: { q?: string; category?: string; page?: number; limit?: number } = {}): Promise<CatalogResult> {
  if (!API_BASE) return { items: [], pagination: { page: 1, limit: input.limit ?? 24, total: 0, pages: 0 } };
  const params = new URLSearchParams();
  if (input.q?.trim()) params.set('q', input.q.trim().slice(0, 120));
  if (input.category) params.set('category', input.category);
  params.set('page', String(Math.max(1, input.page ?? 1)));
  params.set('limit', String(Math.min(60, Math.max(1, input.limit ?? 24))));
  try {
    const response = await fetch(`${API_BASE}/catalog/products?${params.toString()}`, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!response.ok) return { items: [], pagination: { page: 1, limit: input.limit ?? 24, total: 0, pages: 0 } };
    const data = await response.json() as CatalogResult;
    return { items: Array.isArray(data.items) ? data.items : [], pagination: data.pagination ?? { page: 1, limit: 24, total: 0, pages: 0 } };
  } catch {
    return { items: [], pagination: { page: 1, limit: input.limit ?? 24, total: 0, pages: 0 } };
  }
}

export async function getCatalogCategories(): Promise<CatalogCategory[]> {
  if (!API_BASE) return [];
  try {
    const response = await fetch(`${API_BASE}/catalog/categories`, { next: { revalidate: 300 } });
    if (!response.ok) return [];
    const data = await response.json() as CatalogCategory[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function formatPrice(value: string | number, currency = 'ARS') {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value));
}

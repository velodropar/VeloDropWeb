import type { MetadataRoute } from 'next';

const siteUrl = 'https://velodrop.dev.ar';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/catalogo`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
  ];
}

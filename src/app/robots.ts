import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/mi-cuenta/', '/ingresar/', '/crear-cuenta/'],
    },
    sitemap: 'https://velodrop.dev.ar/sitemap.xml',
    host: 'https://velodrop.dev.ar',
  };
}

import type { Metadata } from 'next';
import './globals.css';
import './marketplace.css';

const siteUrl = 'https://velodrop.dev.ar';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'VeloDrop | Tu próximo producto, más cerca',
    template: '%s | VeloDrop',
  },
  description: 'Explorá productos, compará opciones y encontrá lo que necesitás en VeloDrop Argentina.',
  applicationName: 'VeloDrop',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: 'VeloDrop',
    title: 'VeloDrop | Tu próximo producto, más cerca',
    description: 'Explorá productos y encontrá nuevas oportunidades en VeloDrop Argentina.',
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VeloDrop | Tu próximo producto, más cerca',
    description: 'Explorá productos y encontrá nuevas oportunidades en VeloDrop Argentina.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-AR"><body>{children}</body></html>;
}

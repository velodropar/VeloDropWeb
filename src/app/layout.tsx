import type { Metadata } from 'next';
import './globals.css';
import './marketplace.css';
export const metadata: Metadata = { title: 'VeloDrop | Tu próximo producto, más cerca', description: 'Marketplace inteligente. Descubrí productos, ofertas y una nueva forma de comprar.', metadataBase: new URL('https://velodrop.dev.ar') };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es-AR"><body>{children}</body></html>; }

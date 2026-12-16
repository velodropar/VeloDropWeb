import Link from 'next/link';
import AuthForm from '@/components/auth-form';

export const metadata = { title: 'Ingresar | VeloDrop' };

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <Link href="/" className="wordmark">velo<span>drop</span><i>.</i></Link>
      <section className="auth-panel">
        <div className="eyebrow">QUÉ BUENO TENERTE DE VUELTA</div>
        <h1>Ingresá a<br /><em>tu mundo.</em></h1>
        <p className="auth-intro">Accedé a tu cuenta para seguir descubriendo.</p>
        <AuthForm mode="login" />
      </section>
      <Link href="/" className="auth-back">← Volver a la tienda</Link>
    </main>
  );
}

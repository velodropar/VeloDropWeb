import Link from 'next/link';
import AuthForm from '@/components/auth-form';

export const metadata = { title: 'Crear cuenta | VeloDrop' };

export default function RegisterPage() {
  return (
    <main className="auth-shell">
      <Link href="/" className="wordmark">velo<span>drop</span><i>.</i></Link>
      <section className="auth-panel">
        <div className="eyebrow">TU PRÓXIMO DESCUBRIMIENTO EMPIEZA ACÁ</div>
        <h1>Creá tu<br /><em>cuenta.</em></h1>
        <p className="auth-intro">Un espacio para comprar mejor y más simple.</p>
        <AuthForm mode="register" />
      </section>
      <Link href="/" className="auth-back">← Volver a la tienda</Link>
    </main>
  );
}

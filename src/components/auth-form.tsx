'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import GoogleSignIn from '@/components/google-sign-in';
import { useRouter } from 'next/navigation';

type AuthFormProps = { mode: 'login' | 'register' };

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isRegister = mode === 'register';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(Array.isArray(data.message) ? data.message.join('. ') : data.message ?? 'No pudimos completar la operación.');
        return;
      }
      router.push('/mi-cuenta');
      router.refresh();
    } catch {
      setError('No pudimos conectar. Revisá tu conexión e intentá nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {isRegister && <>
        <label>Nombre<input name="firstName" type="text" autoComplete="given-name" maxLength={80} /></label>
        <label>Apellido<input name="lastName" type="text" autoComplete="family-name" maxLength={80} /></label>
      </>}
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Contraseña<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 12 : 1} maxLength={72} /></label>
      {isRegister && <p className="auth-hint">Usá al menos 12 caracteres. Tu contraseña se almacena protegida.</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="button-primary auth-submit" type="submit" disabled={busy}>
        {busy ? 'Un momento…' : isRegister ? 'Crear mi cuenta' : 'Ingresar'} <span>↗</span>
      </button>
      <div className="auth-divider"><span>o también</span></div>
      <GoogleSignIn />
      <p className="auth-switch">
        {isRegister ? '¿Ya tenés cuenta?' : '¿Todavía no tenés cuenta?'}{' '}
        <Link href={isRegister ? '/ingresar' : '/crear-cuenta'}>{isRegister ? 'Ingresá' : 'Creá tu cuenta'}</Link>
      </p>
    </form>
  );
}

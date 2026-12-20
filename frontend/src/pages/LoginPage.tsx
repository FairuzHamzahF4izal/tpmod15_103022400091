import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError, tokenStorage } from '../lib/api';
import type { AuthResponse, AuthUser } from '../types/task';

interface LoginPageProps {
  onLoggedIn: (user: AuthUser) => void;
}

export function LoginPage({ onLoggedIn }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<AuthResponse>(`/auth/${mode}`, { email, password });
      tokenStorage.set(res.accessToken);
      tokenStorage.setUser(res.user);
      onLoggedIn(res.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <main className="auth">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Task Manager</h1>
        <p className="muted">{isLogin ? 'Masuk ke akun Anda' : 'Buat akun baru'}</p>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="budi@example.com"
          autoComplete="email"
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={isLogin ? '••••••••' : 'Minimal 8 karakter'}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          minLength={isLogin ? undefined : 8}
          required
        />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'Memproses...' : isLogin ? 'Login' : 'Daftar'}
        </button>

        <p className="switch">
          {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button
            type="button"
            className="link"
            onClick={() => {
              setMode(isLogin ? 'register' : 'login');
              setError(null);
            }}
          >
            {isLogin ? 'Daftar' : 'Login'}
          </button>
        </p>
      </form>
    </main>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Cloud, Info, LogIn, UserPlus, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import { useGameStore } from '@/store/gameStore';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const initAuth = useGameStore((s) => s.initAuth);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'register') {
        const { error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username: username.trim() || email.split('@')[0] },
          },
        });
        if (signUpErr) throw signUpErr;
        setMessage('Akun berhasil dibuat! Cek email untuk konfirmasi atau langsung login.');
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) throw signInErr;
        await initAuth();
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="p-3"
    >
      <div className="clay-card relative p-5 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal akun"
          className="absolute top-4 right-4 cursor-pointer rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] p-1.5 text-[var(--color-foreground)] hover:border-indigo-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
          <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
          Supabase Cloud Save
        </div>

        <h1
          id="auth-modal-title"
          className="font-display text-2xl font-extrabold text-[var(--color-foreground)]"
        >
          {mode === 'login' ? 'Masuk ke SQL Quest' : 'Buat Akun Pemain'}
        </h1>
        <p className="mt-1 text-xs font-medium text-[var(--color-muted-foreground)]">
          Simpan bintang, XP, streak harian, dan bersaing di papan peringkat global!
        </p>

        {!isSupabaseConfigured ? (
          <div className="mt-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-100">
            <div className="flex items-center gap-1.5 font-extrabold text-amber-900 dark:text-amber-200">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              Mode Demo Lokal Aktif
            </div>
            <p className="mt-1.5">
              Aplikasi saat ini berjalan dalam <strong>Guest/Local Mode</strong> karena file{' '}
              <code className="rounded bg-amber-100 px-1 font-mono dark:bg-amber-900/70">.env.local</code>{' '}
              Supabase belum diisi. Progres bintang & XP kamu tetap tersimpan otomatis di browser ini!
            </p>
            <p className="mt-2">
              Untuk mengaktifkan akun cloud & leaderboard online, isi{' '}
              <code className="rounded bg-amber-100 px-1 font-mono dark:bg-amber-900/70">VITE_SUPABASE_URL</code>{' '}
              dan{' '}
              <code className="rounded bg-amber-100 px-1 font-mono dark:bg-amber-900/70">VITE_SUPABASE_ANON_KEY</code>{' '}
              sesuai panduan di <code className="font-mono">AGENTS.md</code>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="clay-btn-primary mt-4 min-h-[44px] w-full py-2.5 text-sm font-extrabold"
            >
              Lanjut Main di Mode Lokal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-username"
                  className="block text-xs font-bold text-[var(--color-foreground)]"
                >
                  Username Pemain
                </label>
                <input
                  id="auth-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="mis. AnalisJuara"
                  className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm text-[var(--color-foreground)] focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold text-[var(--color-foreground)]"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm text-[var(--color-foreground)] focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold text-[var(--color-foreground)]"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm text-[var(--color-foreground)] focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700 dark:bg-red-950/60 dark:text-red-200">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="clay-btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 py-2.5 text-sm font-extrabold disabled:opacity-60"
            >
              {mode === 'login' ? (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  {loading ? 'Memproses...' : 'Masuk'}
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
                </>
              )}
            </button>

            <div className="text-center text-xs font-semibold text-[var(--color-muted-foreground)]">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="cursor-pointer font-extrabold text-indigo-600 underline dark:text-indigo-300"
                  >
                    Daftar gratis
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="cursor-pointer font-extrabold text-indigo-600 underline dark:text-indigo-300"
                  >
                    Masuk di sini
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}

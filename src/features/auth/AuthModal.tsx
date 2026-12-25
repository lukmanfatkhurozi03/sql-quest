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
      <div className="neo-card-accent relative overflow-hidden">
        <div className="flex items-center justify-between border-b-3 border-[var(--color-border)] bg-[#6d28d9] px-5 py-2.5 text-white">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase">
            <Cloud className="h-4 w-4 text-[#b8f229]" aria-hidden="true" />
            SUPABASE CLOUD SAVE
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal akun"
            className="cursor-pointer rounded border-2 border-[#141414] bg-white p-1 text-[#141414] hover:bg-[#ff5e7e]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <h1
            id="auth-modal-title"
            className="font-display text-2xl font-bold text-[var(--color-foreground)] uppercase"
          >
            {mode === 'login' ? 'Masuk ke SQL Quest' : 'Buat Akun Pemain'}
          </h1>
          <p className="mt-1 text-xs font-semibold text-[var(--color-muted-foreground)]">
            Simpan bintang, XP, streak harian, dan bersaing di leaderboard global!
          </p>

          {!isSupabaseConfigured ? (
            <div className="mt-4 rounded border-2.5 border-[var(--color-border)] bg-[#fff7d6] p-4 text-xs leading-relaxed text-[#141414] dark:bg-[#2a2614] dark:text-[#f6f2e6]">
              <div className="flex items-center gap-1.5 font-mono font-black uppercase">
                <Info className="h-4 w-4 shrink-0 text-[#ff9f1c]" aria-hidden="true" />
                Mode Demo Lokal Aktif
              </div>
              <p className="mt-1.5 font-medium">
                Aplikasi berjalan dalam <strong>Guest/Local Mode</strong> karena{' '}
                <code className="rounded border border-[#141414]/40 bg-white/70 px-1 font-mono dark:bg-black/30">
                  .env.local
                </code>{' '}
                Supabase belum diisi. Progres bintang & XP kamu tetap tersimpan otomatis di browser ini!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="neo-btn-accent mt-4 min-h-[44px] w-full py-2.5 text-xs font-black uppercase"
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
                    className="block font-mono text-xs font-black text-[var(--color-foreground)] uppercase"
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
                    className="mt-1 min-h-[44px] w-full rounded border-2.5 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm font-bold text-[var(--color-foreground)] focus:outline-2 focus:outline-[#6d28d9]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block font-mono text-xs font-black text-[var(--color-foreground)] uppercase"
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
                  className="mt-1 min-h-[44px] w-full rounded border-2.5 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm font-bold text-[var(--color-foreground)] focus:outline-2 focus:outline-[#6d28d9]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block font-mono text-xs font-black text-[var(--color-foreground)] uppercase"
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
                  className="mt-1 min-h-[44px] w-full rounded border-2.5 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm font-bold text-[var(--color-foreground)] focus:outline-2 focus:outline-[#6d28d9]"
                />
              </div>

              {error && (
                <p role="alert" className="rounded border-2 border-[#141414] bg-[#ffe4ea] px-3 py-2 text-xs font-bold text-[#141414]">
                  {error}
                </p>
              )}
              {message && (
                <p role="status" className="rounded border-2 border-[#141414] bg-[#e8fcd9] px-3 py-2 text-xs font-bold text-[#141414]">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="neo-btn-accent flex min-h-[44px] w-full items-center justify-center gap-2 py-2.5 text-xs font-black uppercase disabled:opacity-60"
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

              <div className="text-center text-xs font-bold text-[var(--color-muted-foreground)]">
                {mode === 'login' ? (
                  <>
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="cursor-pointer font-black text-[#6d28d9] underline dark:text-[#b8f229]"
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
                      className="cursor-pointer font-black text-[#6d28d9] underline dark:text-[#b8f229]"
                    >
                      Masuk di sini
                    </button>
                  </>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}

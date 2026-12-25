import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import {
  Flame,
  Gamepad2,
  Home,
  LogIn,
  Map,
  Moon,
  Star,
  Sun,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { AuthModal } from '@/features/auth/AuthModal';
import {
  applyThemeToDom,
  getResolvedTheme,
  subscribeThemeChanges,
  toggleThemeScheme,
  type ResolvedTheme,
} from '@/lib/theme/theme';
import { sfx } from '@/lib/audio/sfx';

export function GameNavbar() {
  const profile = useGameStore((s) => s.profile);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const [authOpen, setAuthOpen] = useState(false);
  const [theme, setTheme] = useState<ResolvedTheme>(() => getResolvedTheme());

  useEffect(() => {
    setTheme(applyThemeToDom());
    return subscribeThemeChanges(setTheme);
  }, []);

  const handleToggleTheme = () => {
    sfx.playClick();
    setTheme(toggleThemeScheme());
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-md border-2 px-3 py-1.5 text-xs font-extrabold tracking-wide uppercase transition ${
      isActive
        ? 'border-[var(--color-border)] bg-[#b8f229] text-[#141414] shadow-[3px_3px_0px_0px_var(--color-shadow)]'
        : 'border-transparent text-[var(--color-foreground)] hover:border-[var(--color-border)] hover:bg-[var(--color-panel)]'
    }`;

  const mobileTabClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-md border-2 px-1 py-1 text-[10px] font-black uppercase tracking-wide transition ${
      isActive
        ? 'border-[var(--color-border)] bg-[#b8f229] text-[#141414] shadow-[2px_2px_0px_0px_var(--color-shadow)]'
        : 'border-transparent text-[var(--color-muted-foreground)]'
    }`;

  return (
    <>
      {/* Full-width architectural Neo-Brutalist top bar (distinct from floating pill style) */}
      <header className="sticky top-0 z-30 border-b-3 border-[var(--color-border)] bg-[var(--color-card)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* Square-cut Zine Brand Block */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md border-2.5 border-[var(--color-border)] bg-[#6d28d9] text-white shadow-[3px_3px_0px_0px_var(--color-shadow)]">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-bold tracking-tight text-[var(--color-foreground)] uppercase">
                  SQL Quest
                </span>
                <span className="hidden rounded border-2 border-[var(--color-border)] bg-[#ff5e7e] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#141414] sm:inline-block">
                  v2.0
                </span>
              </div>
              <div className="mt-0.5 hidden font-mono text-[10px] font-bold tracking-wider text-[var(--color-muted-foreground)] uppercase sm:block">
                DATA ANALYST ARCADE
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-2 md:flex">
            <NavLink to="/map" className={navLinkClass}>
              <Map className="h-4 w-4" aria-hidden="true" />
              <span>Peta</span>
            </NavLink>
            <NavLink to="/leaderboard" className={navLinkClass}>
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span>Peringkat</span>
            </NavLink>
            <NavLink to="/profile" className={navLinkClass}>
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Profil</span>
            </NavLink>
          </nav>

          {/* Player HUD + Theme + Audio + Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="neo-badge flex items-center gap-2 bg-[var(--color-panel)] px-2 py-1 font-mono text-[11px] font-extrabold text-[var(--color-foreground)] sm:gap-2.5 sm:px-3 sm:text-xs"
              aria-label="Statistik pemain"
            >
              <span className="inline-flex items-center gap-1" title="Total Bintang">
                <Star className="h-3.5 w-3.5 fill-[#ff9f1c] text-[var(--color-border)]" aria-hidden="true" />
                {profile.totalStars}
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex" title="Streak Harian">
                <Flame className="h-3.5 w-3.5 fill-[#ff5e7e] text-[var(--color-border)]" aria-hidden="true" />
                {profile.currentStreak}
              </span>
              <span className="rounded border-2 border-[#141414] bg-[#6d28d9] px-1.5 py-0.5 text-[10px] font-extrabold text-white sm:text-[11px]">
                {profile.totalXp} XP
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="neo-btn-secondary flex h-10 w-10 items-center justify-center p-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#b8f229]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[#141414]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Nyalakan efek suara' : 'Matikan efek suara'}
              title={muted ? 'Suara Mati' : 'Suara Aktif'}
              className="neo-btn-secondary flex h-10 w-10 items-center justify-center p-0"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--color-muted-foreground)]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[var(--color-foreground)]" aria-hidden="true" />
              )}
            </button>

            {profile.isGuest ? (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                aria-label="Masuk ke akun"
                className="neo-btn-primary inline-flex h-10 items-center gap-1.5 px-3 text-xs font-extrabold uppercase sm:px-4"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Masuk</span>
              </button>
            ) : (
              <Link
                to="/profile"
                className="neo-btn-secondary hidden h-10 items-center gap-1.5 px-3 text-xs font-extrabold uppercase sm:inline-flex"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="max-w-[90px] truncate">{profile.username}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi seluler"
        className="fixed inset-x-0 bottom-0 z-30 border-t-3 border-[var(--color-border)] bg-[var(--color-card)] px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-1.5">
          <NavLink to="/" end className={mobileTabClass}>
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Beranda</span>
          </NavLink>
          <NavLink to="/map" className={mobileTabClass}>
            <Map className="h-4 w-4" aria-hidden="true" />
            <span>Peta</span>
          </NavLink>
          <NavLink to="/leaderboard" className={mobileTabClass}>
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Rank</span>
          </NavLink>
          <NavLink to="/profile" className={mobileTabClass}>
            <User className="h-4 w-4" aria-hidden="true" />
            <span>Profil</span>
          </NavLink>
        </div>
      </nav>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

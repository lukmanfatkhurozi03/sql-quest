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
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-[var(--color-foreground)] hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50'
    }`;

  const mobileTabClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-extrabold transition ${
      isActive
        ? 'text-indigo-600 dark:text-indigo-300'
        : 'text-[var(--color-muted-foreground)]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b-3 border-[var(--color-border)] bg-[var(--color-card)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-2.5">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl border-2.5 border-indigo-800 bg-indigo-600 text-white shadow-[0_3px_0_0_#3730a3] sm:h-10 sm:w-10">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-base font-extrabold tracking-tight text-[var(--color-foreground)] sm:text-lg">
                SQL Quest
              </div>
              <div className="hidden text-[11px] font-bold text-indigo-600 dark:text-indigo-300 sm:block">
                Data Analyst Adventure
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1.5 md:flex">
            <NavLink to="/map" className={navLinkClass}>
              <Map className="h-4 w-4" aria-hidden="true" />
              <span>Peta Level</span>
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
            {/* Compact HUD visible on mobile too */}
            <div
              className="flex items-center gap-2 rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--color-foreground)] sm:gap-2.5 sm:px-3 sm:text-xs"
              aria-label="Statistik pemain"
            >
              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400" title="Total Bintang">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                {profile.totalStars}
              </span>
              <span className="hidden items-center gap-0.5 text-orange-600 dark:text-orange-400 sm:inline-flex" title="Streak Harian">
                <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-600" aria-hidden="true" />
                {profile.currentStreak}
              </span>
              <span className="rounded-lg bg-indigo-600 px-1.5 py-0.5 text-[10px] text-white sm:px-2 sm:text-[11px]">
                {profile.totalXp} XP
              </span>
            </div>

            {/* Dark/Light Mode Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="clay-btn-secondary flex h-10 w-10 items-center justify-center p-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              )}
            </button>

            {/* Sound Mute Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Nyalakan efek suara' : 'Matikan efek suara'}
              title={muted ? 'Suara Mati' : 'Suara Aktif'}
              className="clay-btn-secondary flex h-10 w-10 items-center justify-center p-0"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--color-muted-foreground)]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
              )}
            </button>

            {profile.isGuest ? (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                aria-label="Masuk ke akun"
                className="clay-btn-primary inline-flex h-10 items-center gap-1.5 px-2.5 text-xs font-extrabold sm:px-3.5 sm:text-sm"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Masuk</span>
              </button>
            ) : (
              <Link
                to="/profile"
                className="clay-btn-secondary hidden h-10 items-center gap-1.5 px-3 text-xs font-extrabold sm:inline-flex"
              >
                <User className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
                <span className="max-w-[90px] truncate">{profile.username}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi seluler"
        className="fixed inset-x-0 bottom-0 z-30 border-t-3 border-[var(--color-border)] bg-[var(--color-card)]/96 px-2 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center justify-around">
          <NavLink to="/" end className={mobileTabClass}>
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Beranda</span>
          </NavLink>
          <NavLink to="/map" className={mobileTabClass}>
            <Map className="h-5 w-5" aria-hidden="true" />
            <span>Peta</span>
          </NavLink>
          <NavLink to="/leaderboard" className={mobileTabClass}>
            <Trophy className="h-5 w-5" aria-hidden="true" />
            <span>Peringkat</span>
          </NavLink>
          <NavLink to="/profile" className={mobileTabClass}>
            <User className="h-5 w-5" aria-hidden="true" />
            <span>Profil</span>
          </NavLink>
        </div>
      </nav>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import {
  Flame,
  Gamepad2,
  LogIn,
  Map,
  Star,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { AuthModal } from '@/features/auth/AuthModal';

export function GameNavbar() {
  const profile = useGameStore((s) => s.profile);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const [authOpen, setAuthOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold transition ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-indigo-950 hover:bg-indigo-100/80'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b-3 border-indigo-200 bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-indigo-600">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2.5 border-indigo-800 bg-indigo-600 text-white shadow-[0_3px_0_0_#3730a3]">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg font-extrabold tracking-tight text-indigo-950">
                SQL Quest
              </div>
              <div className="hidden text-[11px] font-bold text-indigo-600 sm:block">
                Data Analyst Adventure
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
            <NavLink to="/map" className={navLinkClass}>
              <Map className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Peta Level</span>
            </NavLink>
            <NavLink to="/leaderboard" className={navLinkClass}>
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Peringkat</span>
            </NavLink>
            <NavLink to="/profile" className={navLinkClass}>
              <User className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Profil</span>
            </NavLink>
          </nav>

          {/* Player HUD + Audio + Auth */}
          <div className="flex items-center gap-2">
            <div
              className="hidden items-center gap-2.5 rounded-2xl border-2 border-indigo-200 bg-indigo-50/90 px-3 py-1 text-xs font-extrabold text-indigo-950 md:flex"
              aria-label="Statistik pemain"
            >
              <span className="inline-flex items-center gap-1 text-amber-700" title="Total Bintang">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                {profile.totalStars}
              </span>
              <span className="inline-flex items-center gap-1 text-orange-700" title="Streak Harian">
                <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-600" aria-hidden="true" />
                {profile.currentStreak}
              </span>
              <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-[11px] text-white">
                {profile.totalXp} XP
              </span>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Nyalakan efek suara' : 'Matikan efek suara'}
              title={muted ? 'Suara Mati' : 'Suara Aktif'}
              className="clay-btn-secondary p-2 text-indigo-900"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-slate-500" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              )}
            </button>

            {profile.isGuest ? (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="clay-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold sm:text-sm"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Masuk</span>
              </button>
            ) : (
              <Link
                to="/profile"
                className="clay-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold"
              >
                <User className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                <span className="max-w-[90px] truncate">{profile.username}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

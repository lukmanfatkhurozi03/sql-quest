import { useState } from 'react';
import {
  Briefcase,
  Check,
  Coffee,
  Flame,
  GraduationCap,
  Lock,
  LogOut,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { BADGES, LEVELS, getRankInfo } from '@/data/curriculum';
import { CharacterSprite } from '@/features/game/stage/CharacterSprite';
import { sfx } from '@/lib/audio/sfx';
import { useGameStore } from '@/store/gameStore';
import type { BadgeDefinition } from '@/types/game';

const AVATAR_OPTIONS = [
  { id: 'boy_glasses', label: 'Andi', color: '#4F46E5' },
  { id: 'girl_bob', label: 'Citra', color: '#EC4899' },
  { id: 'boy_cap', label: 'Budi', color: '#0EA5E9' },
  { id: 'girl_ponytail', label: 'Dewi', color: '#F59E0B' },
  { id: 'boy_curly', label: 'Eko', color: '#10B981' },
];

function BadgeIcon({ icon }: { icon: BadgeDefinition['icon'] }) {
  switch (icon) {
    case 'graduation':
      return <GraduationCap className="h-5 w-5" aria-hidden="true" />;
    case 'coffee':
      return <Coffee className="h-5 w-5" aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className="h-5 w-5" aria-hidden="true" />;
    case 'star':
      return <Star className="h-5 w-5" aria-hidden="true" />;
    case 'flame':
      return <Flame className="h-5 w-5" aria-hidden="true" />;
    case 'trophy':
      return <Trophy className="h-5 w-5" aria-hidden="true" />;
    default:
      return <Sparkles className="h-5 w-5" aria-hidden="true" />;
  }
}

export function ProfilePage() {
  const profile = useGameStore((s) => s.profile);
  const progress = useGameStore((s) => s.progress);
  const unlockedBadges = useGameStore((s) => s.unlockedBadges);
  const updateLocalProfile = useGameStore((s) => s.updateLocalProfile);
  const signOut = useGameStore((s) => s.signOut);

  const [usernameInput, setUsernameInput] = useState(profile.username);
  const [savedNotice, setSavedNotice] = useState(false);

  const rank = getRankInfo(profile.totalXp);
  const completedCount = Object.values(progress).filter((p) => p.status === 'completed').length;

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;
    sfx.playClick();
    await updateLocalProfile({ username: usernameInput.trim() });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-7">
      {/* Player Card */}
      <section className="clay-card mb-6 grid grid-cols-1 gap-6 p-5 sm:mb-7 sm:p-6 md:grid-cols-12">
        <div className="flex flex-col items-center justify-center md:col-span-4">
          <div className="rounded-3xl border-3 border-[var(--color-border)] bg-[var(--color-panel)] p-4">
            <CharacterSprite avatar={profile.avatarId} expression="happy" size={108} />
          </div>
          <span className="mt-3 rounded-full bg-indigo-600 px-3.5 py-1 text-xs font-extrabold text-white">
            {rank.title}
          </span>
        </div>

        <div className="md:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-2xl font-extrabold text-[var(--color-foreground)] sm:text-3xl">
              Profil Pemain
            </h1>
            {!profile.isGuest && (
              <button
                type="button"
                onClick={() => void signOut()}
                className="clay-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 dark:text-red-400"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Keluar
              </button>
            )}
          </div>

          <form onSubmit={handleSaveName} className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="profile-username"
                className="block text-xs font-bold text-[var(--color-foreground)]"
              >
                Nama Pemain
              </label>
              <input
                id="profile-username"
                type="text"
                maxLength={24}
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm font-bold text-[var(--color-foreground)] focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="clay-btn-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 py-2 text-sm font-extrabold"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Tersimpan
                </>
              ) : (
                'Simpan Nama'
              )}
            </button>
          </form>

          {/* Avatar Picker */}
          <div className="mt-4">
            <div className="mb-2 text-xs font-bold text-[var(--color-foreground)]">
              Pilih Avatar Karakter
            </div>
            <div className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap">
              {AVATAR_OPTIONS.map((av) => {
                const selected = profile.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      void updateLocalProfile({ avatarId: av.id });
                    }}
                    className={`cursor-pointer flex flex-col items-center rounded-2xl border-2.5 p-1.5 transition sm:p-2 ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 shadow-sm dark:bg-indigo-950/70'
                        : 'border-[var(--color-border)] bg-[var(--color-card)] hover:border-indigo-400'
                    }`}
                  >
                    <CharacterSprite avatar={av.id} shirtColor={av.color} size={44} />
                    <span className="mt-1 text-[10px] font-bold text-[var(--color-foreground)] sm:text-[11px]">
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total XP', val: `${profile.totalXp}` },
              { label: 'Total Bintang', val: `${profile.totalStars}/${LEVELS.length * 3}` },
              { label: 'Misi Selesai', val: `${completedCount}/${LEVELS.length}` },
              { label: 'Streak Terbaik', val: `${profile.longestStreak} hari` },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border-2 border-[var(--color-border)] bg-[var(--color-panel)] p-3 text-center"
              >
                <div className="font-display text-xl font-extrabold text-[var(--color-foreground)]">
                  {s.val}
                </div>
                <div className="text-[11px] font-bold text-[var(--color-muted-foreground)]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Badges Gallery */}
      <section className="clay-card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[var(--color-foreground)]">
              Koleksi Badge & Achievement
            </h2>
            <p className="text-xs font-medium text-[var(--color-muted-foreground)]">
              {unlockedBadges.length} dari {BADGES.length} badge telah dibuka
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-2xl border-2.5 p-4 ${
                  unlocked
                    ? 'border-amber-300 bg-amber-50/75 dark:border-amber-700 dark:bg-amber-950/45'
                    : 'border-[var(--color-border)] bg-[var(--color-panel)] opacity-75'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 ${
                    unlocked
                      ? 'border-amber-400 bg-amber-400 text-slate-950'
                      : 'border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)]'
                  }`}
                >
                  {unlocked ? <BadgeIcon icon={badge.icon} /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[var(--color-foreground)]">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-snug text-[var(--color-muted-foreground)]">
                    {badge.description}
                  </p>
                  <span className="mt-1.5 inline-block rounded-md bg-[var(--color-card)] px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                    {unlocked ? 'Terbuka' : `+${badge.xpReward} XP`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

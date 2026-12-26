import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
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
import { JOB_CONTRACTS } from '@/data/jobs';
import { CharacterSprite } from '@/features/game/stage/CharacterSprite';
import { sfx } from '@/lib/audio/sfx';
import { useGameStore } from '@/store/gameStore';
import type { BadgeDefinition } from '@/types/game';

const AVATAR_OPTIONS = [
  { id: 'boy_glasses', label: 'Andi', color: '#6D28D9' },
  { id: 'girl_bob', label: 'Citra', color: '#FF5E7E' },
  { id: 'boy_cap', label: 'Budi', color: '#0EA5E9' },
  { id: 'girl_ponytail', label: 'Dewi', color: '#FF9F1C' },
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
  const navigate = useNavigate();
  const profile = useGameStore((s) => s.profile);
  const progress = useGameStore((s) => s.progress);
  const unlockedBadges = useGameStore((s) => s.unlockedBadges);
  const updateLocalProfile = useGameStore((s) => s.updateLocalProfile);
  const signOut = useGameStore((s) => s.signOut);

  const [usernameInput, setUsernameInput] = useState(profile.username);
  const [savedNotice, setSavedNotice] = useState(false);

  // Sinkronkan input username jika profile berubah (login / keluar)
  useEffect(() => {
    setUsernameInput(profile.username);
  }, [profile.username]);

  const handleSignOut = async () => {
    sfx.playClick();
    await signOut();
    navigate('/', { replace: true });
  };

  const rank = getRankInfo(profile.totalXp);
  const totalChallenges =
    LEVELS.length + JOB_CONTRACTS.reduce((acc, j) => acc + j.tickets.length, 0);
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
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Player Card */}
      <section className="neo-card mb-7 grid grid-cols-1 gap-6 p-5 sm:p-6 md:grid-cols-12">
        <div className="flex flex-col items-center justify-center md:col-span-4">
          <div className="rounded-md border-3 border-[var(--color-border)] bg-[#b8f229] p-4 shadow-[5px_5px_0px_0px_var(--color-shadow)]">
            <CharacterSprite avatar={profile.avatarId} expression="happy" size={108} />
          </div>
          <span className="neo-badge mt-4 bg-[#6d28d9] px-3.5 py-1 font-mono text-xs font-black text-white uppercase">
            {rank.title}
          </span>
        </div>

        <div className="md:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-3xl font-bold text-[var(--color-foreground)] uppercase">
              Kartu Profil Pemain
            </h1>
            {!profile.isGuest && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="neo-btn-coral inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase"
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
                className="block font-mono text-xs font-black text-[var(--color-foreground)] uppercase"
              >
                Nama Pemain
              </label>
              <input
                id="profile-username"
                type="text"
                maxLength={24}
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-md border-2.5 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-sm font-bold text-[var(--color-foreground)] focus:bg-[var(--color-card)] focus:outline-2 focus:outline-[#6d28d9]"
              />
            </div>
            <button
              type="submit"
              className="neo-btn-accent inline-flex min-h-[44px] items-center justify-center gap-1.5 px-5 py-2 text-xs font-black uppercase"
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
          <div className="mt-5">
            <div className="mb-2 font-mono text-xs font-black text-[var(--color-foreground)] uppercase">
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
                    className={`cursor-pointer flex flex-col items-center rounded-md border-2.5 border-[var(--color-border)] p-1.5 transition sm:p-2 ${
                      selected
                        ? 'bg-[#b8f229] text-[#141414] shadow-[3px_3px_0px_0px_var(--color-shadow)]'
                        : 'bg-[var(--color-card)] text-[var(--color-foreground)] hover:bg-[var(--color-panel)]'
                    }`}
                  >
                    <CharacterSprite avatar={av.id} shirtColor={av.color} size={44} />
                    <span className="mt-1 font-mono text-[10px] font-black uppercase sm:text-[11px]">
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
              { label: 'TOTAL XP', val: `${profile.totalXp}` },
              { label: 'BINTANG', val: `${profile.totalStars}/${totalChallenges * 3}` },
              { label: 'SELESAI', val: `${completedCount}/${totalChallenges}` },
              { label: 'BEST STREAK', val: `${profile.longestStreak} HARI` },
            ].map((s) => (
              <div key={s.label} className="neo-panel p-3 text-center">
                <div className="font-mono text-lg font-black text-[var(--color-foreground)] sm:text-xl">
                  {s.val}
                </div>
                <div className="font-mono text-[10px] font-bold text-[var(--color-muted-foreground)]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Badges Gallery */}
      <section className="neo-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2.5 border-[var(--color-border)] pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--color-foreground)] uppercase">
              Koleksi Badge & Achievement
            </h2>
            <p className="font-mono text-xs font-bold text-[var(--color-muted-foreground)]">
              {unlockedBadges.length} / {BADGES.length} TERBUKA
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-md border-2.5 border-[var(--color-border)] p-4 ${
                  unlocked
                    ? 'bg-[#fff7d6] shadow-[4px_4px_0px_0px_var(--color-shadow)] dark:bg-[#2a2614]'
                    : 'bg-[var(--color-panel)] opacity-75'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-[var(--color-border)] ${
                    unlocked
                      ? 'bg-[#ff9f1c] text-[#141414] shadow-[2px_2px_0px_0px_var(--color-shadow)]'
                      : 'bg-[var(--color-card)] text-[var(--color-muted-foreground)]'
                  }`}
                >
                  {unlocked ? <BadgeIcon icon={badge.icon} /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--color-foreground)] uppercase">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium leading-snug text-[var(--color-muted-foreground)]">
                    {badge.description}
                  </p>
                  <span
                    className={`mt-2 inline-block rounded border-2 border-[var(--color-border)] px-2 py-0.5 font-mono text-[10px] font-black uppercase ${
                      unlocked
                        ? 'bg-[#b8f229] text-[#141414]'
                        : 'bg-[var(--color-card)] text-[var(--color-foreground)]'
                    }`}
                  >
                    {unlocked ? 'UNLOCKED' : `+${badge.xpReward} XP`}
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

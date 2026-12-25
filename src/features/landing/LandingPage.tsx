import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Coffee,
  Cpu,
  GraduationCap,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { CharacterSprite } from '@/features/game/stage/CharacterSprite';
import { sfx } from '@/lib/audio/sfx';

const PREVIEW_STUDENTS = [
  { id: 'andi', name: 'Andi', score: 92, avatar: 'boy_glasses', shirt: '#4F46E5' },
  { id: 'budi', name: 'Budi', score: 74, avatar: 'boy_cap', shirt: '#0EA5E9' },
  { id: 'citra', name: 'Citra', score: 88, avatar: 'girl_bob', shirt: '#EC4899' },
  { id: 'dewi', name: 'Dewi', score: 82, avatar: 'girl_ponytail', shirt: '#F59E0B' },
  { id: 'eko', name: 'Eko', score: 95, avatar: 'boy_curly', shirt: '#10B981' },
];

export function LandingPage() {
  const [filtered, setFiltered] = useState(false);

  const toggleDemo = () => {
    sfx.playStepForward();
    setFiltered((v) => !v);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-12">
      {/* HERO SECTION */}
      <section className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border-2 border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-1.5 text-xs font-extrabold text-indigo-700 shadow-xs dark:text-indigo-200">
            <Sparkles className="h-4 w-4 text-orange-500" aria-hidden="true" />
            <span>Game SQL 2D Interaktif untuk Calon Data Analyst</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[var(--color-foreground)] sm:text-5xl">
            Tulis SQL, Lihat Karakter{' '}
            <span className="text-indigo-600 dark:text-indigo-400">Langsung Bergerak!</span>
          </h1>

          <p className="mt-3.5 max-w-xl text-sm font-medium leading-relaxed text-[var(--color-muted-foreground)] sm:text-lg">
            Belajar PostgreSQL lewat tutorial interaktif lalu praktik di panggung 2D: panggil murid
            di ruang kelas, hitung omzet kafe kampus, hingga taklukkan kasus{' '}
            <strong className="text-[var(--color-foreground)]">JOIN, CTE & Window Function</strong>{' '}
            di kantor startup — nyaman dimainkan di laptop maupun HP!
          </p>

          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-3.5">
            <Link
              to="/play/ch1-panggil-juara"
              onClick={() => sfx.playClick()}
              className="clay-btn-accent inline-flex min-h-[48px] items-center justify-center gap-2 px-6 py-3 text-base font-extrabold"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              Mulai Main Level 1
            </Link>
            <Link
              to="/map"
              onClick={() => sfx.playClick()}
              className="clay-btn-secondary inline-flex min-h-[48px] items-center justify-center gap-2 px-5 py-3 text-base font-extrabold"
            >
              Lihat Peta 15 Misi
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3.5 text-xs font-bold text-[var(--color-muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-indigo-500" aria-hidden="true" />
              Ada Tutorial Sebelum Main
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              PostgreSQL Asli di Browser
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Gratis • HP & Desktop
            </span>
          </div>
        </div>

        {/* INTERACTIVE HERO DEMO STAGE */}
        <div className="lg:col-span-6">
          <div className="clay-card overflow-hidden bg-gradient-to-b from-indigo-100 via-sky-50 to-amber-50 p-4 sm:p-5 dark:from-indigo-950/90 dark:via-slate-900 dark:to-indigo-950/80">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-3 border-amber-700 bg-emerald-900 px-3.5 py-2.5 text-emerald-50 dark:bg-emerald-950">
              <code className="font-mono text-[11px] sm:text-sm">
                SELECT name FROM students{' '}
                <span className={filtered ? 'font-bold text-amber-300' : 'opacity-65'}>
                  {filtered ? 'WHERE score > 85;' : ';'}
                </span>
              </code>
              <button
                type="button"
                onClick={toggleDemo}
                className="min-h-[36px] cursor-pointer rounded-xl bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
              >
                {filtered ? 'Reset Kelas' : 'Coba Filter > 85'}
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1 pt-4 pb-2 sm:gap-2 sm:pt-5">
              {PREVIEW_STUDENTS.map((s) => {
                const active = filtered && s.score > 85;
                const dimmed = filtered && !active;
                return (
                  <motion.div
                    key={s.id}
                    animate={{
                      y: active ? -12 : 0,
                      scale: active ? 1.07 : dimmed ? 0.92 : 1,
                      opacity: dimmed ? 0.45 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    className="flex flex-col items-center"
                  >
                    {active && (
                      <span className="mb-1 rounded-lg bg-emerald-500 px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-xs sm:text-[10px]">
                        Hadir!
                      </span>
                    )}
                    <div className="w-[50px] sm:w-[66px]">
                      <CharacterSprite
                        avatar={s.avatar}
                        shirtColor={s.shirt}
                        expression={active ? 'happy' : 'idle'}
                        size={66}
                        className="h-auto w-full"
                      />
                    </div>
                    <div className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-1 py-0.5 text-center">
                      <div className="truncate text-[10px] font-extrabold text-[var(--color-foreground)] sm:text-[11px]">
                        {s.name}
                      </div>
                      <div className="font-mono text-[9px] font-bold text-indigo-600 dark:text-indigo-300 sm:text-[10px]">
                        {s.score}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <p className="mt-3 text-center text-xs font-semibold text-indigo-900 dark:text-indigo-200">
              {filtered
                ? 'Keren! Andi (92), Citra (88), dan Eko (95) langsung maju karena nilainya > 85!'
                : 'Ketuk tombol "Coba Filter > 85" di papan tulis untuk melihat karakter bereaksi!'}
            </p>
          </div>
        </div>
      </section>

      {/* 3 CHAPTERS SHOWCASE */}
      <section className="mt-12 sm:mt-16" aria-labelledby="chapters-heading">
        <div className="mb-6 text-center">
          <h2
            id="chapters-heading"
            className="font-display text-2xl font-extrabold text-[var(--color-foreground)] sm:text-3xl"
          >
            Petualangan 3 Dunia Data Analyst
          </h2>
          <p className="mt-1.5 text-sm font-medium text-[var(--color-muted-foreground)]">
            Tiap level diawali tutorial singkat dengan contoh kasus berbeda sebelum masuk ruangan
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: GraduationCap,
              color:
                'bg-indigo-100 text-indigo-700 border-indigo-300 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-700',
              title: 'Chapter 1: Ruang Kelas',
              desc: 'Panggil 5 murid yang tepat ke depan kelas dan podium menggunakan SELECT, WHERE, AND/OR, ORDER BY, dan LIKE.',
              slug: '/play/ch1-panggil-juara',
              tag: 'Pemula • 5 Misi',
            },
            {
              icon: Coffee,
              color:
                'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700',
              title: 'Chapter 2: Kafe Kampus',
              desc: 'Bantu Mas Raka menghitung total omzet, menu terlaris, rata-rata harga, dan target pendapatan dengan SUM, COUNT, AVG, GROUP BY & HAVING.',
              slug: '/play/ch2-total-omzet',
              tag: 'Menengah • 5 Misi',
            },
            {
              icon: Briefcase,
              color:
                'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700',
              title: 'Chapter 3: Kantor Startup',
              desc: 'Pecahkan studi kasus Data Analyst sungguhan: INNER JOIN, CTE (WITH), Window Function RANK(), dan Funnel Konversi!',
              slug: '/play/ch3-join-divisi',
              tag: 'Lanjutan • 5 Misi',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="clay-card flex flex-col justify-between p-5">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className={`rounded-2xl border-2 p-2.5 ${item.color}`}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-[var(--color-muted)] px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-200">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-[var(--color-foreground)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                    {item.desc}
                  </p>
                </div>
                <Link
                  to={item.slug}
                  className="clay-btn-secondary mt-5 inline-flex min-h-[44px] items-center justify-center gap-1.5 py-2 text-xs font-extrabold"
                >
                  Masuk Chapter
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="clay-card mt-12 bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-center text-white sm:mt-14 sm:p-7">
        <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
          <Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          Raih 45 Bintang & Pangkat Chief Data Officer
        </div>
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
          Siap Menggerakkan Karakter dengan Query Pertamamu?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-indigo-100">
          Tanpa daftar dulu pun kamu bisa langsung belajar tutorial, bermain, dan mengumpulkan bintang!
        </p>
        <div className="mt-5">
          <Link
            to="/map"
            className="clay-btn-accent inline-flex min-h-[46px] items-center gap-2 px-6 py-3 text-sm font-extrabold"
          >
            <Star className="h-4 w-4 fill-current" aria-hidden="true" />
            Buka Peta Petualangan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}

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
  Terminal,
  Trophy,
} from 'lucide-react';
import { CharacterSprite } from '@/features/game/stage/CharacterSprite';
import { Magnetic } from '@/components/motion/MagneticButton';
import { VelocityTilt } from '@/components/motion/VelocityTilt';
import { sfx } from '@/lib/audio/sfx';

const PREVIEW_STUDENTS = [
  { id: 'andi', name: 'Andi', score: 92, avatar: 'boy_glasses', shirt: '#6D28D9' },
  { id: 'budi', name: 'Budi', score: 74, avatar: 'boy_cap', shirt: '#0EA5E9' },
  { id: 'citra', name: 'Citra', score: 88, avatar: 'girl_bob', shirt: '#FF5E7E' },
  { id: 'dewi', name: 'Dewi', score: 82, avatar: 'girl_ponytail', shirt: '#FF9F1C' },
  { id: 'eko', name: 'Eko', score: 95, avatar: 'boy_curly', shirt: '#10B981' },
];

export function LandingPage() {
  const [filtered, setFiltered] = useState(false);

  const toggleDemo = () => {
    sfx.playStepForward();
    setFiltered((v) => !v);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:py-12">
      {/* ASYMMETRIC ZINE HERO */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <div className="neo-badge mb-4 inline-flex -rotate-1 items-center gap-2 bg-[#ff5e7e] px-3.5 py-1.5 font-mono text-xs font-extrabold text-[#141414] uppercase">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>ARCADE SQL 2D • DATA ANALYST EDITION</span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-[var(--color-foreground)] uppercase sm:text-5xl lg:text-[3.4rem]">
            Tulis Query SQL,{' '}
            <span className="mt-1 inline-block -rotate-1 rounded-md border-3 border-[var(--color-border)] bg-[#b8f229] px-3 py-0.5 text-[#141414] shadow-[5px_5px_0px_0px_var(--color-shadow)]">
              Gerakkan Karakter!
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm font-semibold leading-relaxed text-[var(--color-muted-foreground)] sm:text-base">
            Bukan sekadar latihan teks kering. Kuasai PostgreSQL dari ruang kelas, kafe kampus,
            sampai kantor startup lewat tutorial kasus berbeda dan panggung 2D reaktif — langsung di
            browser HP maupun laptop.
          </p>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Magnetic className="w-full sm:w-auto">
              <Link
                to="/play/ch1-absen-kelas"
                onClick={() => sfx.playClick()}
                className="neo-btn-accent inline-flex min-h-[50px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-black tracking-wide uppercase sm:w-auto"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Mulai Level 1
              </Link>
            </Magnetic>
            <Link
              to="/map"
              onClick={() => sfx.playClick()}
              className="neo-btn-primary inline-flex min-h-[50px] items-center justify-center gap-2 px-5 py-3 text-sm font-black tracking-wide uppercase"
            >
              Peta 36 Misi
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/jobs"
              onClick={() => sfx.playClick()}
              className="neo-btn-coral inline-flex min-h-[50px] items-center justify-center gap-2 px-5 py-3 text-sm font-black tracking-wide uppercase"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Bursa Proyek
            </Link>
          </div>

          {/* Brutalist Feature Stamps */}
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              { icon: BookOpen, label: 'Tutorial Pra-Level', bg: 'bg-[var(--color-card)]' },
              { icon: Cpu, label: 'PostgreSQL WASM', bg: 'bg-[var(--color-card)]' },
              { icon: ShieldCheck, label: 'Gratis • HP & PC', bg: 'bg-[var(--color-card)]' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`neo-badge flex items-center gap-2 px-3 py-2 text-xs font-extrabold text-[var(--color-foreground)] ${item.bg}`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#6d28d9] dark:text-[#b8f229]" aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ARCADE CABINET 2D LIVE DEMO FRAME WITH VELOCITY TILT */}
        <div className="lg:col-span-6">
          <VelocityTilt maxTilt={4.5} velocityBoost={0.16}>
            <div className="neo-card-accent overflow-hidden">
            {/* Arcade Window Title Bar */}
            <div className="flex items-center justify-between border-b-3 border-[var(--color-border)] bg-[#6d28d9] px-4 py-2 text-white">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                <Terminal className="h-4 w-4 text-[#b8f229]" aria-hidden="true" />
                <span>LIVE_STAGE // CLASSROOM_10A</span>
              </div>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-xs border-2 border-[#141414] bg-[#ff5e7e]" />
                <span className="h-3 w-3 rounded-xs border-2 border-[#141414] bg-[#ff9f1c]" />
                <span className="h-3 w-3 rounded-xs border-2 border-[#141414] bg-[#b8f229]" />
              </div>
            </div>

            <div className="bg-[#faf6ea] p-4 sm:p-5 dark:bg-[#171b28]">
              {/* SQL Command Strip */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border-2.5 border-[var(--color-border)] bg-[#141414] px-3.5 py-2.5 text-[#f6f2e6]">
                <code className="font-mono text-[11px] sm:text-xs">
                  SELECT name FROM students{' '}
                  <span className={filtered ? 'font-extrabold text-[#b8f229]' : 'opacity-60'}>
                    {filtered ? 'WHERE score > 85;' : ';'}
                  </span>
                </code>
                <button
                  type="button"
                  onClick={toggleDemo}
                  className="neo-btn-accent min-h-[36px] px-3 py-1 font-mono text-[11px] font-black uppercase"
                >
                  {filtered ? 'Reset' : 'Run Filter > 85'}
                </button>
              </div>

              {/* 5 Students Interactive Lineup */}
              <div className="grid grid-cols-5 gap-1.5 pt-4 pb-2 sm:gap-2">
                {PREVIEW_STUDENTS.map((s) => {
                  const active = filtered && s.score > 85;
                  const dimmed = filtered && !active;
                  return (
                    <motion.div
                      key={s.id}
                      animate={{
                        y: active ? -12 : 0,
                        scale: active ? 1.05 : dimmed ? 0.92 : 1,
                        opacity: dimmed ? 0.4 : 1,
                      }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      className="flex flex-col items-center"
                    >
                      {active && (
                        <span className="mb-1 rounded border-2 border-[#141414] bg-[#b8f229] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#141414] uppercase shadow-[2px_2px_0px_0px_#141414]">
                          MATCH!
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
                      <div className="mt-1 w-full rounded border-2 border-[var(--color-border)] bg-[var(--color-card)] px-1 py-0.5 text-center shadow-[2px_2px_0px_0px_var(--color-shadow)]">
                        <div className="truncate text-[10px] font-black text-[var(--color-foreground)] sm:text-[11px]">
                          {s.name}
                        </div>
                        <div className="font-mono text-[9px] font-bold text-[#6d28d9] dark:text-[#b8f229] sm:text-[10px]">
                          {s.score}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-3 rounded border-2 border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-2 text-center font-mono text-[11px] font-bold text-[var(--color-foreground)]">
                {filtered
                  ? 'OUTPUT: Andi (92), Citra (88), Eko (95) maju serentak!'
                  : 'KLIK "RUN FILTER > 85" UNTUK UJI REAKSI KARAKTER SEKARANG'}
              </div>
            </div>
          </div>
          </VelocityTilt>
        </div>
      </section>

      {/* 3 CHAPTERS EDITORIAL GRID */}
      <section className="mt-14 sm:mt-18" aria-labelledby="chapters-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-3 border-[var(--color-border)] pb-3">
          <div>
            <span className="font-mono text-xs font-extrabold tracking-widest text-[#6d28d9] uppercase dark:text-[#b8f229]">
              // KURIKULUM BERBASIS CERITA
            </span>
            <h2
              id="chapters-heading"
              className="mt-1 font-display text-3xl font-bold text-[var(--color-foreground)] uppercase"
            >
              3 Dunia Petualangan Data
            </h2>
          </div>
          <span className="neo-badge bg-[var(--color-card)] px-3 py-1 font-mono text-xs font-extrabold text-[var(--color-foreground)]">
            36 MISI + 36 TUTORIAL
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              num: '01',
              icon: GraduationCap,
              headerBg: 'bg-[#b8f229] text-[#141414]',
              title: 'Ruang Kelas',
              desc: 'Latih SELECT, seluruh operator WHERE (=, !=, >, <=, BETWEEN, IN, AND), ORDER BY ASC/DESC, LIMIT, OFFSET, dan LIKE.',
              slug: '/play/ch1-absen-kelas',
              tag: 'PEMULA • 12 MISI',
            },
            {
              num: '02',
              icon: Coffee,
              headerBg: 'bg-[#ff9f1c] text-[#141414]',
              title: 'Kafe Kampus',
              desc: 'Latih DISTINCT, COUNT, SUM, SUM+WHERE, MIN/MAX, AVG/ROUND, GROUP BY multi-kasus, serta HAVING SUM & COUNT.',
              slug: '/play/ch2-distinct-hari',
              tag: 'MENENGAH • 12 MISI',
            },
            {
              num: '03',
              icon: Briefcase,
              headerBg: 'bg-[#ff5e7e] text-[#141414]',
              title: 'Kantor Startup',
              desc: 'Pecahkan kasus Data Analyst nyata: INNER/LEFT JOIN, 3-Table JOIN, CASE WHEN, Subquery, CTE, RANK/PARTITION BY & Funnel.',
              slug: '/play/ch3-join-divisi',
              tag: 'LANJUTAN • 12 MISI',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <VelocityTilt key={item.title} maxTilt={6} velocityBoost={0.2}>
                <div className="neo-card flex h-full flex-col justify-between overflow-hidden">
                  <div>
                    <div
                      className={`flex items-center justify-between border-b-3 border-[var(--color-border)] px-4 py-3 ${item.headerBg}`}
                    >
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        CHAPTER {item.num}
                      </span>
                      <span className="rounded border-2 border-[#141414] bg-white px-2 py-0.5 font-mono text-[10px] font-black text-[#141414]">
                        {item.tag}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-2xl font-bold text-[var(--color-foreground)] uppercase">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--color-muted-foreground)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      to={item.slug}
                      className="neo-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 py-2 text-xs font-black uppercase"
                    >
                      Masuk Ruangan
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </VelocityTilt>
            );
          })}
        </div>
      </section>

      {/* BOTTOM BRUTALIST BANNER */}
      <section className="neo-card mt-14 bg-[#6d28d9] p-6 text-white sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded border-2 border-[#141414] bg-[#b8f229] px-3 py-1 font-mono text-xs font-black text-[#141414] uppercase shadow-[3px_3px_0px_0px_#141414]">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              108 BINTANG • 7 BADGES • LEADERBOARD
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase sm:text-3xl">
              Siap Naik Pangkat Jadi Chief Data Officer?
            </h2>
            <p className="mt-1 text-sm font-medium text-indigo-100">
              Mulai gratis tanpa perlu daftar — progres tersimpan otomatis dan bisa disinkronkan ke Supabase.
            </p>
          </div>
          <Magnetic>
            <Link
              to="/map"
              className="neo-btn-accent inline-flex min-h-[50px] shrink-0 items-center gap-2 px-6 py-3 text-sm font-black uppercase"
            >
              Buka Peta Dunia
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Magnetic>
        </div>
      </section>
    </main>
  );
}

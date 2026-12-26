import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  HeartPulse,
  Leaf,
  MapPin,
  Package,
  ShieldAlert,
  Sparkles,
  Truck,
} from 'lucide-react';
import { JOB_CONTRACTS } from '@/data/jobs';
import { VelocityTilt } from '@/components/motion/VelocityTilt';
import { useGameStore } from '@/store/gameStore';
import { sfx } from '@/lib/audio/sfx';
import type { JobSector } from '@/types/game';

const SECTOR_FILTERS: { id: 'all' | JobSector; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'pemerintahan', label: 'BPBD / Publik' },
  { id: 'kesehatan', label: 'Kesehatan' },
  { id: 'logistik', label: 'Logistik' },
  { id: 'lingkungan', label: 'Lingkungan' },
  { id: 'inventori', label: 'Inventori' },
  { id: 'pendidikan', label: 'Pendidikan' },
];

function SectorIcon({ sector }: { sector: JobSector }) {
  switch (sector) {
    case 'pemerintahan':
      return <ShieldAlert className="h-5 w-5" aria-hidden="true" />;
    case 'kesehatan':
      return <HeartPulse className="h-5 w-5" aria-hidden="true" />;
    case 'logistik':
      return <Truck className="h-5 w-5" aria-hidden="true" />;
    case 'lingkungan':
      return <Leaf className="h-5 w-5" aria-hidden="true" />;
    case 'inventori':
      return <Package className="h-5 w-5" aria-hidden="true" />;
    case 'pendidikan':
      return <GraduationCap className="h-5 w-5" aria-hidden="true" />;
  }
}

export function JobBoardPage() {
  const [selectedSector, setSelectedSector] = useState<'all' | JobSector>('all');
  const progress = useGameStore((s) => s.jobProgress);

  const totalTickets = JOB_CONTRACTS.reduce((acc, j) => acc + j.tickets.length, 0);
  const completedTickets = JOB_CONTRACTS.reduce(
    (acc, j) => acc + j.tickets.filter((t) => progress[t.id]?.status === 'completed').length,
    0,
  );
  const completedContracts = JOB_CONTRACTS.filter((j) =>
    j.tickets.every((t) => progress[t.id]?.status === 'completed'),
  ).length;

  const filteredJobs =
    selectedSector === 'all'
      ? JOB_CONTRACTS
      : JOB_CONTRACTS.filter((j) => j.sector === selectedSector);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header Banner */}
      <section className="neo-card-accent mb-7 flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center">
        <div>
          <div className="neo-badge inline-flex -rotate-1 items-center gap-1.5 bg-[#ff5e7e] px-3 py-1 font-mono text-xs font-black text-[#141414] uppercase">
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            MODE KERJA NYATA • FREELANCE DATA ANALYST
          </div>
          <h1 className="mt-2.5 font-display text-3xl font-bold text-[var(--color-foreground)] uppercase">
            Bursa Proyek & Kontrak Data
          </h1>
          <p className="mt-1 max-w-2xl text-sm font-semibold text-[var(--color-muted-foreground)]">
            Ambil kontrak analisis data dari berbagai instansi & organisasi nyata — mulai dari{' '}
            <strong className="text-[var(--color-foreground)]">BPBD</strong>,{' '}
            <strong className="text-[var(--color-foreground)]">RSUD</strong>,{' '}
            <strong className="text-[var(--color-foreground)]">Dinas Lingkungan Hidup</strong>, hingga
            logistik & inventori gudang.
          </p>
        </div>

        <div className="neo-panel flex shrink-0 items-center gap-4 px-4 py-3">
          <div className="text-center">
            <div className="font-mono text-xl font-black text-[var(--color-foreground)]">
              {completedContracts}/{JOB_CONTRACTS.length}
            </div>
            <div className="font-mono text-[10px] font-bold text-[var(--color-muted-foreground)] uppercase">
              Instansi
            </div>
          </div>
          <div className="h-8 w-0.5 bg-[var(--color-border)]" />
          <div className="text-center">
            <div className="font-mono text-xl font-black text-[#6d28d9] dark:text-[#b8f229]">
              {completedTickets}/{totalTickets}
            </div>
            <div className="font-mono text-[10px] font-bold text-[var(--color-muted-foreground)] uppercase">
              Tiket SQL
            </div>
          </div>
        </div>
      </section>

      {/* Sector Filter Bar with Tab Pill Glide */}
      <div
        role="tablist"
        aria-label="Filter sektor instansi"
        className="no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {SECTOR_FILTERS.map((sec) => {
          const active = selectedSector === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                sfx.playClick();
                setSelectedSector(sec.id);
              }}
              className={`relative shrink-0 cursor-pointer rounded-md px-3.5 py-2 font-mono text-xs font-black uppercase transition-colors ${
                active
                  ? 'text-[#141414]'
                  : 'border-2 border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] hover:bg-[var(--color-panel)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="job-sector-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-md border-2 border-[var(--color-border)] bg-[#b8f229] shadow-[3px_3px_0px_0px_var(--color-shadow)]"
                />
              )}
              <span className="relative z-10">{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Job Contract Cards Grid */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredJobs.map((job) => {
          const doneCount = job.tickets.filter((t) => progress[t.id]?.status === 'completed').length;
          const totalXp = job.tickets.reduce((acc, t) => acc + t.xpReward, 0);
          const allDone = doneCount === job.tickets.length;

          return (
            <VelocityTilt key={job.id} maxTilt={5.5} velocityBoost={0.18}>
              <article className="neo-card flex h-full flex-col justify-between overflow-hidden">
                <div>
                  {/* Colored Top Header Strip */}
                  <div
                    className="flex items-center justify-between gap-2 border-b-3 border-[var(--color-border)] px-4 py-3 text-[#141414]"
                    style={{ backgroundColor: job.accentColor }}
                  >
                    <div className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase">
                      <span className="flex h-8 w-8 items-center justify-center rounded border-2 border-[#141414] bg-white shadow-[2px_2px_0px_0px_#141414]">
                        <SectorIcon sector={job.sector} />
                      </span>
                      <span className="truncate">{job.sectorLabel}</span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded border-2 border-[#141414] bg-white px-2 py-0.5 font-mono text-[10px] font-black text-[#141414]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {job.city}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-xl font-bold leading-tight text-[var(--color-foreground)] uppercase">
                        {job.organization}
                      </h2>
                      {allDone && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded border-2 border-[#141414] bg-[#b8f229] px-2 py-0.5 font-mono text-[10px] font-black text-[#141414] uppercase">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          LUNAS
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs font-medium leading-relaxed text-[var(--color-muted-foreground)] sm:text-sm">
                      {job.summary}
                    </p>

                    {/* Ticket Preview List */}
                    <div className="mt-4 space-y-1.5 border-t-2 border-[var(--color-border)]/35 pt-3">
                      {job.tickets.map((t) => {
                        const isTicketDone = progress[t.id]?.status === 'completed';
                        return (
                          <div
                            key={t.id}
                            className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold"
                          >
                            <span
                              className={`flex min-w-0 items-center gap-1.5 truncate ${
                                isTicketDone
                                  ? 'text-emerald-700 line-through dark:text-[#b8f229]'
                                  : 'text-[var(--color-foreground)]'
                              }`}
                            >
                              <span
                                className={`h-2 w-2 shrink-0 rounded-none border border-[var(--color-border)] ${
                                  isTicketDone ? 'bg-[#b8f229]' : 'bg-[var(--color-panel)]'
                                }`}
                              />
                              <span className="truncate">
                                #{t.orderIndex} {t.title}
                              </span>
                            </span>
                            <span className="shrink-0 text-[10px] text-[var(--color-muted-foreground)]">
                              +{t.xpReward}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="border-t-2 border-[var(--color-border)]/40 bg-[var(--color-panel)] px-4 py-3.5 sm:px-5">
                  <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] font-black">
                    <span className="text-[var(--color-foreground)]">
                      PROGRES: {doneCount}/{job.tickets.length} TIKET
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#6d28d9] dark:text-[#b8f229]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />+{totalXp} XP
                    </span>
                  </div>
                  <Link
                    to={`/jobs/${job.slug}`}
                    onClick={() => sfx.playClick()}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 py-2 text-xs font-black uppercase ${
                      allDone ? 'neo-btn-secondary' : 'neo-btn-accent'
                    }`}
                  >
                    {allDone
                      ? 'Review Kontrak'
                      : doneCount > 0
                        ? 'Lanjutkan Kontrak'
                        : 'Ambil Pekerjaan'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </VelocityTilt>
          );
        })}
      </section>
    </main>
  );
}

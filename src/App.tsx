import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { MotionConfig } from 'motion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GameNavbar } from '@/components/layout/GameNavbar';
import { LandingPage } from '@/features/landing/LandingPage';
import { WorldMapPage } from '@/features/map/WorldMapPage';
import { GamePlayPage } from '@/features/game/GamePlayPage';
import { JobBoardPage } from '@/features/jobs/JobBoardPage';
import { JobWorkspacePage } from '@/features/jobs/JobWorkspacePage';
import { LeaderboardPage } from '@/features/leaderboard/LeaderboardPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { useGameStore } from '@/store/gameStore';

const queryClient = new QueryClient();

export default function App() {
  const initAuth = useGameStore((s) => s.initAuth);

  useEffect(() => {
    void initAuth();
  }, [initAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <div className="flex min-h-dvh flex-col pb-20 md:pb-0">
            <GameNavbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/map" element={<WorldMapPage />} />
                <Route path="/play/:levelSlug" element={<GamePlayPage />} />
                <Route path="/jobs" element={<JobBoardPage />} />
                <Route path="/jobs/:jobSlug" element={<JobWorkspacePage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <footer className="mt-12 border-t-3 border-[var(--color-border)] bg-[var(--color-card)] py-5 text-center font-mono text-xs font-bold text-[var(--color-muted-foreground)] uppercase">
              SQL QUEST // NEO-BRUTALIST SQL GAME • REACT + PGLITE + SUPABASE
            </footer>
          </div>
        </BrowserRouter>
      </MotionConfig>
    </QueryClientProvider>
  );
}

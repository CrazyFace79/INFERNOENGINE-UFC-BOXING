import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import SidebarNavigation from '@/components/SidebarNavigation';
import TopBar from '@/components/TopBar';
import ErrorBoundary from '@/components/ErrorBoundary';
import LoadingState from '@/components/LoadingState';
import { ThemeProvider } from '@/contexts/ThemeContext';
import AuthPage from '@/pages/AuthPage';
import Footer from '@/components/Footer';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

// Lazy load pages for code splitting
const HomePage = React.lazy(() => import('@/pages/HomePage'));
const Dashboard = React.lazy(() => import('@/pages/Dashboard'));
const UFCAnalyzer = React.lazy(() => import('@/pages/UFCAnalyzer'));
const FootballAnalyzer = React.lazy(() => import('@/pages/FootballAnalyzer'));
const NBAAnalyzer = React.lazy(() => import('@/pages/NBAAnalyzer'));
const GodModeCenter = React.lazy(() => import('@/pages/GodModeCenter'));
const PredictionsHub = React.lazy(() => import('@/pages/PredictionsHub'));
const PredictionMatrix = React.lazy(() => import('@/pages/PredictionMatrix'));
const SettingsPage = React.lazy(() => import('@/pages/SettingsPage'));
const JarvisPage = React.lazy(() => import('@/pages/JarvisPage'));
const APIKeysManager = React.lazy(() => import('@/pages/APIKeysManager'));
const AlertsPage = React.lazy(() => import('@/pages/AlertsPage'));
const UpcomingEventsPage = React.lazy(() => import('@/pages/UpcomingEventsPage'));
const DataSyncPage = React.lazy(() => import('@/pages/DataSyncPage'));
const AnalyticsPage = React.lazy(() => import('@/pages/AnalyticsPage'));
const BoxingAnalyzer = React.lazy(() => import('@/pages/BoxingAnalyzer'));
const K1Analyzer = React.lazy(() => import('@/pages/K1Analyzer'));
const TennisAnalyzer = React.lazy(() => import('@/pages/TennisAnalyzer'));
const PremiumPage = React.lazy(() => import('@/pages/PremiumPage'));
const DataQualityDashboard = React.lazy(() => import('@/pages/DataQualityDashboard'));
const IASettings = React.lazy(() => import('@/pages/IASettings'));
const HelpPage = React.lazy(() => import('@/pages/HelpPage'));
const MLBAnalyzer = React.lazy(() => import('@/pages/MLBAnalyzer'));
const NFLAnalyzer = React.lazy(() => import('@/pages/NFLAnalyzer'));
const ProfitabilityPage = React.lazy(() => import('@/pages/ProfitabilityPage'));
const PricingPage = React.lazy(() => import('@/pages/PricingPage'));
const NHLAnalyzer = React.lazy(() => import('@/pages/NHLAnalyzer'));
const F1Analyzer = React.lazy(() => import('@/pages/F1Analyzer'));
const MotoGPAnalyzer = React.lazy(() => import('@/pages/MotoGPAnalyzer'));
const EsportsAnalyzer = React.lazy(() => import('@/pages/EsportsAnalyzer'));
const History = React.lazy(() => import('@/pages/History'));
const ExportPage = React.lazy(() => import('@/pages/ExportPage'));
const LeaderboardPage = React.lazy(() => import('@/pages/LeaderboardPage'));
const NotificationSettings = React.lazy(() => import('@/pages/NotificationSettings'));
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'));

const pageVariants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  in: {
    opacity: 1,
    y: 0,
  },
  out: {
    opacity: 0,
    y: -20,
  },
};

const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.5,
};

const AnimatedRoute = ({ children }) => {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      {children}
    </motion.div>
  );
};

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="trazops-theme">
      <Router>
        <Helmet>
          <title>TRAZOPS · Sports Analyzer</title>
          <meta name="description" content="Sports analytics and betting value: UFC, NFL, NBA, soccer and tennis with real data." />
        </Helmet>
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
          <Suspense fallback={<div />}>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/*" element={<MainLayout />} />
            </Routes>
          </Suspense>
          <Toaster />
        </div>
      </Router>
    </ThemeProvider>
  );
}

const MainLayout = () => {
  const location = useLocation();
  return (
    <>
      <SidebarNavigation />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex flex-col">
          {location.pathname === '/k1' && (
            <div className="mx-8 mt-6 px-4 py-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 text-yellow-200 text-sm">
              <b>{tt('Sin base de datos pública.')}</b> {tt('K-1 no tiene fuentes abiertas de resultados ni de cuotas. Los combates de esta página son de muestra; para un combate real usa el análisis manual de la página de Boxeo. UFC, boxeo, fútbol, tenis, NBA y NFL sí usan datos reales al día.')}
            </div>
          )}
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <Suspense fallback={<LoadingState />}>
                <Routes location={location} key={location.pathname}>
                  <Route path="/" element={<AnimatedRoute><HomePage /></AnimatedRoute>} />
                  <Route path="/dashboard" element={<AnimatedRoute><Dashboard /></AnimatedRoute>} />
                  <Route path="/upcoming-events" element={<AnimatedRoute><UpcomingEventsPage /></AnimatedRoute>} />
                  <Route path="/ufc" element={<AnimatedRoute><UFCAnalyzer /></AnimatedRoute>} />
                  <Route path="/football" element={<AnimatedRoute><FootballAnalyzer /></AnimatedRoute>} />
                  <Route path="/nba" element={<AnimatedRoute><NBAAnalyzer /></AnimatedRoute>} />
                  <Route path="/god-mode" element={<AnimatedRoute><GodModeCenter /></AnimatedRoute>} />
                  <Route path="/predictions" element={<AnimatedRoute><PredictionsHub /></AnimatedRoute>} />
                  <Route path="/prediction-matrix" element={<AnimatedRoute><PredictionMatrix /></AnimatedRoute>} />
                  <Route path="/settings" element={<AnimatedRoute><SettingsPage /></AnimatedRoute>} />
                  <Route path="/jarvis" element={<AnimatedRoute><JarvisPage /></AnimatedRoute>} />
                  <Route path="/alerts" element={<AnimatedRoute><AlertsPage /></AnimatedRoute>} />
                  <Route path="/api-keys" element={<AnimatedRoute><APIKeysManager /></AnimatedRoute>} />
                  <Route path="/data-sync" element={<AnimatedRoute><DataSyncPage /></AnimatedRoute>} />
                  <Route path="/analytics" element={<AnimatedRoute><AnalyticsPage /></AnimatedRoute>} />
                  <Route path="/boxing" element={<AnimatedRoute><BoxingAnalyzer /></AnimatedRoute>} />
                  <Route path="/k1" element={<AnimatedRoute><K1Analyzer /></AnimatedRoute>} />
                  <Route path="/tennis" element={<AnimatedRoute><TennisAnalyzer /></AnimatedRoute>} />
                  <Route path="/premium" element={<AnimatedRoute><PremiumPage /></AnimatedRoute>} />
                  <Route path="/data-quality" element={<AnimatedRoute><DataQualityDashboard /></AnimatedRoute>} />
                  <Route path="/ia-settings" element={<AnimatedRoute><IASettings /></AnimatedRoute>} />
                  <Route path="/help" element={<AnimatedRoute><HelpPage /></AnimatedRoute>} />
                  <Route path="/mlb" element={<AnimatedRoute><MLBAnalyzer /></AnimatedRoute>} />
                  <Route path="/nfl" element={<AnimatedRoute><NFLAnalyzer /></AnimatedRoute>} />
                  <Route path="/rentabilidad" element={<AnimatedRoute><ProfitabilityPage /></AnimatedRoute>} />
                  <Route path="/pricing" element={<AnimatedRoute><PricingPage /></AnimatedRoute>} />
                  <Route path="/nhl" element={<AnimatedRoute><NHLAnalyzer /></AnimatedRoute>} />
                  <Route path="/f1" element={<AnimatedRoute><F1Analyzer /></AnimatedRoute>} />
                  <Route path="/motogp" element={<AnimatedRoute><MotoGPAnalyzer /></AnimatedRoute>} />
                  <Route path="/esports" element={<AnimatedRoute><EsportsAnalyzer /></AnimatedRoute>} />
                  <Route path="/history" element={<AnimatedRoute><History /></AnimatedRoute>} />
                  <Route path="/export" element={<AnimatedRoute><ExportPage /></AnimatedRoute>} />
                  <Route path="/leaderboard" element={<AnimatedRoute><LeaderboardPage /></AnimatedRoute>} />
                  <Route path="/notifications" element={<AnimatedRoute><NotificationSettings /></AnimatedRoute>} />
                  <Route path="/assistant" element={<Navigate to="/jarvis" replace />} />
                  <Route path="*" element={<AnimatedRoute><NotFoundPage /></AnimatedRoute>} />
                </Routes>
              </Suspense>
            </AnimatePresence>
          </ErrorBoundary>
          <Footer />
        </main>
      </div>
    </>
  );
};

export default App;
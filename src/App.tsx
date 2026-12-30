import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { CursorAmbientCanvas } from './components/CursorAmbientCanvas';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { GlobalWorld3D } from './components/GlobalWorld3D';
import { HeroLoadingVeil } from './components/HeroLoadingVeil';
import { Navbar } from './components/Navbar';
import { RouteMetaSync } from './components/RouteMetaSync';
import { PortfolioProvider } from './store/PortfolioContext';
import { HomePage } from './pages/HomePage';

const ManageProjectsPage = import.meta.env.DEV
  ? lazy(() =>
      import('./pages/ManageProjectsPage').then((m) => ({
        default: m.ManageProjectsPage,
      })),
    )
  : null;
const ResumePage = lazy(() =>
  import('./pages/ResumePage').then((m) => ({ default: m.ResumePage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <BrowserRouter>
          <RouteMetaSync />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[700] focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-ink"
          >
            Skip to main content
          </a>
          <CustomCursor />
          <CursorAmbientCanvas />
          <HeroLoadingVeil />
          <GlobalWorld3D />
          <div className="relative z-10 flex min-h-dvh flex-col">
            <Navbar />
            <div className="flex-1">
              <Suspense
                fallback={<div className="min-h-dvh bg-paper" aria-hidden="true" />}
              >
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  {import.meta.env.DEV && ManageProjectsPage && (
                    <Route path="/projects/manage" element={<ManageProjectsPage />} />
                  )}
                  <Route path="/resume" element={<ResumePage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </div>
            <Footer />
          </div>
        </BrowserRouter>
      </PortfolioProvider>
    </MotionConfig>
  );
}

export default App;

import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import HomePage from './pages/HomePage';
import EmiPage from './pages/EmiPage';
import SipPage from './pages/SipPage';
import CompoundPage from './pages/CompoundPage';
import { BookNavigationProvider } from './contexts/BookNavigationContext';
import { useAuth } from './contexts/AuthContext';
import UsersPage from './pages/UsersPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { trackPageView } from './lib/admin';

function App() {
  const { user, isOwner } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);
  const lastTrackedPath = useRef('');

  const navigateWithTurns = (to, turns = 3) => {
    if (isNavigating) {
      return;
    }

    setIsNavigating(true);
    navigate(to);
    window.setTimeout(() => setIsNavigating(false), 180);
  };

  useEffect(() => {
    if (!user?.uid) {
      return;
    }

    const path = location.pathname || '/';
    if (lastTrackedPath.current === path) {
      return;
    }

    lastTrackedPath.current = path;
    trackPageView(path, user.uid).catch(() => undefined);
  }, [location.pathname, user?.uid]);

  return (
    <BookNavigationProvider value={{ navigateWithTurns }}>
      <div className="min-h-screen text-slate-900">
        <Header />
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="book-scene">
            <div className="book-page">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/calculators/emi" element={<EmiPage />} />
                <Route path="/calculators/sip" element={<SipPage />} />
                <Route path="/calculators/compound" element={<CompoundPage />} />
                <Route path="/admin/users" element={isOwner ? <UsersPage /> : <Navigate to="/" replace />} />
                <Route path="/admin/analytics" element={isOwner ? <AnalyticsPage /> : <Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </BookNavigationProvider>
  );
}

export default App;

import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { CategoryPage } from './pages/CategoryPage';
import { TipPage } from './pages/TipPage';
import { SearchPage } from './pages/SearchPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { EndingsPage } from './pages/EndingsPage';
import { InstallPage } from './pages/InstallPage';
// The map and its 3,500+ pins load only when someone opens it.
const MapPage = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="c/:id" element={<CategoryPage />} />
          <Route path="tip/:id" element={<TipPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="checklist" element={<ChecklistPage />} />
          <Route path="endings" element={<EndingsPage />} />
          <Route path="install" element={<InstallPage />} />
          <Route path="map" element={<Suspense fallback={<p className="text-zinc-400">Loading map…</p>}><MapPage /></Suspense>} />
          <Route path="*" element={<p>Page not found. <Link to="/" className="text-neon-pink">Go home</Link></p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

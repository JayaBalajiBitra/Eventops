import { useEffect, useRef, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router';
import { Activity, LayoutDashboard, ClipboardList, Building2 } from 'lucide-react';
import { Dashboard, Departments } from './Overview';
import { IncidentQueue } from './IncidentQueue';
import { IncidentDetail } from './IncidentDetail';
import { IncidentFormPage } from './IncidentForm';
import { PageHeader } from './components';

export function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState<{ path: string; text: string } | null>(null);
  const consumed = useRef<string | null>(null);
  useEffect(() => {
    const state = location.state as Record<string, unknown> | null;
    const incoming = typeof state?.notice === 'string' ? state.notice : null;
    if (incoming && consumed.current !== location.key) {
      consumed.current = location.key;
      setNotice({ path: location.pathname, text: incoming });
      const rest = { ...state };
      delete rest.notice;
      navigate(location.pathname + location.search + location.hash, {
        replace: true,
        state: Object.keys(rest).length ? rest : null,
      });
    } else if (!incoming) {
      setNotice((current) => (current && current.path !== location.pathname ? null : current));
    }
  }, [location.key, location.pathname, location.search, location.hash, location.state, navigate]);
  const visibleNotice = notice && notice.path === location.pathname ? notice.text : null;
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <Activity size={22} aria-hidden="true" />
          </span>
          <span>
            Event<span className="brand-accent">Ops</span>
          </span>
        </div>
        <nav aria-label="Primary navigation">
          <NavLink to="/" end>
            <LayoutDashboard size={18} aria-hidden="true" />
            Dashboard
          </NavLink>
          <NavLink to="/incidents">
            <ClipboardList size={18} aria-hidden="true" />
            Incidents
          </NavLink>
          <NavLink to="/departments">
            <Building2 size={18} aria-hidden="true" />
            Departments
          </NavLink>
        </nav>
      </aside>
      <main id="main" tabIndex={-1}>
        <div className="content">
          {visibleNotice && (
            <div className="notice" role="status">
              {visibleNotice}
            </div>
          )}
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/incidents" element={<IncidentQueue />} />
            <Route path="/incidents/new" element={<IncidentFormPage />} />
            <Route path="/incidents/:id" element={<IncidentDetail />} />
            <Route path="/incidents/:id/edit" element={<IncidentFormPage />} />
            <Route path="/departments" element={<Departments />} />
            <Route
              path="*"
              element={
                <>
                  <PageHeader title="Page not found" back="/incidents" />
                  <p>Choose a page from the navigation.</p>
                </>
              }
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

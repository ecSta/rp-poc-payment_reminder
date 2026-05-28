import { Outlet, NavLink } from 'react-router-dom';

export function Layout() {
  return (
    <div className="layout">
      <nav className="nav">
        <NavLink to="/" className="nav-brand">
          <span className="nav-brand-icon">🧬</span>
          Payment Reminder
        </NavLink>
        <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          ⚡ Workflows
        </NavLink>
        <NavLink to="/patients" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          👤 Patients
        </NavLink>
      </nav>
      <Outlet />
    </div>
  );
}

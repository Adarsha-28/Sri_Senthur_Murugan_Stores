import { NavLink, Outlet } from 'react-router-dom';
import {
  FileSpreadsheet,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Settings,
  Store,
  Tags,
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';

export default function Layout() {
  const { logout } = useAuth();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-badge">
            <Store size={20} />
          </div>
          <div>
            <h2>Sri Senthur Murugan Stores</h2>
            <div className="brand-sub">Sales Management</div>
          </div>
        </div>
        <nav className="nav-links">
          <NavLink to="/" end><LayoutDashboard size={17} /> Dashboard</NavLink>
          <NavLink to="/sales"><IndianRupee size={17} /> Sales</NavLink>
          <NavLink to="/categories"><Tags size={17} /> Categories</NavLink>
          <NavLink to="/reports"><FileSpreadsheet size={17} /> Reports</NavLink>
          <NavLink to="/settings"><Settings size={17} /> Settings</NavLink>
        </nav>
        <button className="btn ghost" onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

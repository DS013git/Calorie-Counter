import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Scale, BarChart2, User, LogOut, Leaf, Menu, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/food-log',  icon: BookOpen,         label: 'Food Log'  },
  { to: '/weight',    icon: Scale,             label: 'Weight'    },
  { to: '/analytics', icon: BarChart2,         label: 'Analytics' },
  { to: '/profile',   icon: User,              label: 'Profile'   },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <>
      {/* Mobile toggle */}
      <button className="sidebar-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {open && <div className="sidebar-overlay" onClick={close} />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <Link to="/dashboard" onClick={close}>
            <div className="sidebar-logo-icon">🥗</div>
            <span>NutriTrack</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu</div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={close}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="sidebar-user-info">
              <strong>{user?.name}</strong>
              <span>{user?.goal === 'lose' ? '🎯 Lose weight' : user?.goal === 'gain' ? '💪 Gain muscle' : '⚖️ Maintain'}</span>
            </div>
            <button className="sidebar-logout" onClick={logout} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

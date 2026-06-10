import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDateDisplay, formatDate } from '../utils/helpers';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const today = formatDateDisplay(formatDate(new Date()));

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="navbar">
      <p className="navbar-date">{today}</p>

      <div className="navbar-actions">
        <div className="navbar-user" ref={ref} onClick={() => setOpen(!open)}>
          <div className="navbar-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <span className="navbar-username">{user?.name?.split(' ')[0]}</span>
          <ChevronDown size={14} />

          {open && (
            <div className="user-dropdown">
              <Link to="/profile" className="dropdown-item" onClick={() => setOpen(false)}>
                <User size={15} /> Profile
              </Link>
              <div style={{ height: 1, background: '#e2e8f0', margin: '0 .75rem' }} />
              <button className="dropdown-item danger" onClick={() => { logout(); setOpen(false); }}>
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

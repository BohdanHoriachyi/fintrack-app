import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const navItems = [
  { path: '/dashboard', labelKey: 'dashboard', icon: '📊' },
  { path: '/transactions', labelKey: 'transactions', icon: '💳' },
  { path: '/budgets', labelKey: 'budgets', icon: '🎯' },
  { path: '/advice', labelKey: 'advice', icon: '💡' },
  { path: '/premium', labelKey: 'premium', icon: '⭐' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <h2>FinTrack</h2>
        <span>Finance Tracker</span>
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <span className="sidebar__icon">{item.icon}</span>
            {t(item.labelKey)}
          </NavLink>
        ))}

        <div className="sidebar__divider" />

        <button
          className="sidebar__link"
          onClick={logout}
          style={{ border: 'none', background: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', font: 'inherit' }}
        >
          <span className="sidebar__icon">🚪</span>
          {t('logout')}
        </button>
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <div className="sidebar__avatar">{getInitials(user?.name)}</div>
          <div className="sidebar__user-info">
            <div className="sidebar__user-name">{user?.name}</div>
            <div className="sidebar__user-email">{user?.email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

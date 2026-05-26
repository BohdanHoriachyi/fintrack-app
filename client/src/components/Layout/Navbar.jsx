import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

const pageTitles = {
  '/dashboard': 'dashboard',
  '/transactions': 'transactions',
  '/budgets': 'budgets',
  '/advice': 'advice',
  '/premium': 'premium',
};

export default function Navbar() {
  const { pathname } = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  
  const titleKey = pageTitles[pathname] || 'FinTrack';
  const title = t(titleKey) === titleKey && titleKey !== 'FinTrack' ? pageTitles[pathname] : t(titleKey);

  return (
    <header className="navbar">
      <h1 className="navbar__title" style={{ textTransform: 'capitalize' }}>
        {title === 'FinTrack' ? title : title}
      </h1>
      <div className="navbar__actions" style={{ display: 'flex', gap: '0.5rem' }}>
        <button 
          className="btn btn--ghost btn--sm" 
          onClick={toggleLanguage}
          title="Toggle Language"
        >
          {language === 'en' ? '🇺🇦 UA' : '🇺🇸 EN'}
        </button>
        <button 
          className="btn btn--ghost btn--sm" 
          onClick={toggleTheme}
          title="Toggle Theme"
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>
        <button className="navbar__btn" aria-label="Notifications" title="Notifications">
          🔔
        </button>
      </div>
    </header>
  );
}

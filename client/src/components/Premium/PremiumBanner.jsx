import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PremiumBanner() {
  const { user } = useAuth();

  if (user?.isPremium) return null;

  return (
    <div className="premium-banner">
      <div className="premium-banner__content">
        <span className="premium-banner__icon">⭐</span>
        <div className="premium-banner__text">
          <h3>Unlock Premium Features</h3>
          <p>Get advanced investment advice, trend analysis, and more.</p>
        </div>
      </div>
      <Link to="/premium" className="btn btn--premium btn--sm">
        Upgrade Now
      </Link>
    </div>
  );
}

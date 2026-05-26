import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import API from '../api/axios';

const features = [
  {
    icon: '📈',
    title: 'Trend Analysis',
    text: 'Track expense trends over time with detailed month-by-month breakdowns.',
  },
  {
    icon: '💰',
    title: 'Investment Allocation',
    text: 'Get personalized portfolio allocation based on your savings rate.',
  },
  {
    icon: '🏛️',
    title: 'Tax Optimization',
    text: 'Discover tax-advantaged strategies to maximize your returns.',
  },
  {
    icon: '🔄',
    title: 'DCA Strategy',
    text: 'Custom dollar-cost averaging recommendations for steady growth.',
  },
  {
    icon: '🎯',
    title: 'Debt Payoff Plan',
    text: 'Optimized strategies to eliminate debt faster.',
  },
  {
    icon: '📊',
    title: 'Advanced Reports',
    text: 'In-depth financial reports with actionable insights.',
  },
];

export default function PremiumPage() {
  const { user, updateUser } = useAuth();
  const { addNotification } = useNotifications();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/payments/create-checkout');
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to start checkout';
      addNotification({
        type: 'danger',
        title: 'Payment Error',
        message: message.includes('not configured')
          ? 'Stripe is not configured. Set STRIPE_SECRET_KEY in the server .env file.'
          : message,
      });

      // For demo: activate premium locally
      if (message.includes('not configured')) {
        addNotification({
          type: 'info',
          title: 'Demo Mode',
          message: 'Premium activated in demo mode (local only).',
          duration: 5000,
        });
        updateUser({ isPremium: true });
      }
    } finally {
      setLoading(false);
    }
  };

  if (user?.isPremium) {
    return (
      <div className="premium-page">
        <div className="premium-hero">
          <div className="premium-hero__icon">🎉</div>
          <h1 className="premium-hero__title">You&apos;re Premium!</h1>
          <p className="premium-hero__subtitle">
            Enjoy full access to all advanced investment tools and financial insights.
          </p>
        </div>

        <div className="premium-features">
          {features.map((f) => (
            <div key={f.title} className="premium-feature">
              <div className="premium-feature__icon">{f.icon}</div>
              <h3 className="premium-feature__title">{f.title}</h3>
              <p className="premium-feature__text">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="premium-page">
      <div className="premium-hero">
        <div className="premium-hero__icon">⭐</div>
        <h1 className="premium-hero__title">Upgrade to Premium</h1>
        <p className="premium-hero__subtitle">
          Take your financial journey to the next level with advanced insights and tools.
        </p>
      </div>

      <div className="premium-features">
        {features.map((f, i) => (
          <div
            key={f.title}
            className="premium-feature"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="premium-feature__icon">{f.icon}</div>
            <h3 className="premium-feature__title">{f.title}</h3>
            <p className="premium-feature__text">{f.text}</p>
          </div>
        ))}
      </div>

      <div className="premium-price">
        <div className="premium-price__amount">$9.99</div>
        <div className="premium-price__period">/month</div>
      </div>

      <button
        className="btn btn--premium btn--lg"
        onClick={handleUpgrade}
        disabled={loading}
      >
        {loading ? (
          <><span className="btn__spinner" /> Processing...</>
        ) : (
          '⭐ Get Premium Access'
        )}
      </button>
    </div>
  );
}

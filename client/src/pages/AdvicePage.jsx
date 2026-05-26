import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import AdviceCard from '../components/Advice/AdviceCard';
import Loader from '../components/UI/Loader';

export default function AdvicePage() {
  const { user } = useAuth();
  const [basicAdvice, setBasicAdvice] = useState([]);
  const [premiumAdvice, setPremiumAdvice] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdvice = async () => {
      try {
        const { data } = await API.get('/advice');
        setBasicAdvice(data.advice);
        setSummary(data.summary);

        // Fetch premium advice if user is premium
        if (user?.isPremium) {
          try {
            const { data: premData } = await API.get('/advice/premium');
            setPremiumAdvice(premData.advice);
          } catch (err) {
            console.log('Premium advice not available');
          }
        }
      } catch (err) {
        console.error('Failed to fetch advice:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdvice();
  }, [user?.isPremium]);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-header__title">Investment Advice</h1>
        <p className="page-header__subtitle">
          Personalized recommendations based on your financial data
        </p>
      </div>

      {/* Summary Stats */}
      {summary && (
        <div className="stats-grid" style={{ marginBottom: 'var(--space-2xl)' }}>
          <div className="stat-card stat-card--income">
            <div className="stat-card__label">3-Month Income</div>
            <div className="stat-card__value">${summary.totalIncome.toFixed(2)}</div>
          </div>
          <div className="stat-card stat-card--expense">
            <div className="stat-card__label">3-Month Expenses</div>
            <div className="stat-card__value">${summary.totalExpense.toFixed(2)}</div>
          </div>
          <div className="stat-card stat-card--balance">
            <div className="stat-card__label">Savings Rate</div>
            <div className="stat-card__value">{summary.savingsRate}%</div>
          </div>
        </div>
      )}

      {/* Basic Advice */}
      <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card__header">
          <h2 className="card__title">💡 Your Recommendations</h2>
        </div>
        <div className="advice-grid">
          {basicAdvice.map((advice) => (
            <AdviceCard key={advice.id} advice={advice} />
          ))}
        </div>
      </div>

      {/* Premium Advice */}
      {user?.isPremium ? (
        premiumAdvice.length > 0 && (
          <div className="card">
            <div className="card__header">
              <h2 className="card__title">⭐ Premium Insights</h2>
            </div>
            <div className="advice-grid">
              {premiumAdvice.map((advice) => (
                <AdviceCard key={advice.id} advice={advice} />
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>🔒</div>
          <h3 style={{ marginBottom: 'var(--space-sm)' }}>
            Unlock Premium Investment Insights
          </h3>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-lg)', maxWidth: '400px', margin: '0 auto var(--space-lg)' }}>
            Get advanced trend analysis, personalized investment allocation strategies, 
            tax optimization tips, and more.
          </p>
          <Link to="/premium" className="btn btn--premium">
            ⭐ Upgrade to Premium
          </Link>
        </div>
      )}
    </div>
  );
}

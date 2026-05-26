import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTransactions } from '../context/TransactionContext';
import { useLanguage } from '../context/LanguageContext';
import StatCard from '../components/Dashboard/StatCard';
import TransactionItem from '../components/Transactions/TransactionItem';
import PremiumBanner from '../components/Premium/PremiumBanner';
import Loader from '../components/UI/Loader';

export default function DashboardPage() {
  const {
    transactions,
    summary,
    loading,
    fetchTransactions,
    fetchSummary,
    deleteTransaction,
  } = useTransactions();
  
  const { t } = useLanguage();

  useEffect(() => {
    fetchTransactions({ page: 1, limit: 5 });
    fetchSummary();
  }, [fetchTransactions, fetchSummary]);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this transaction?')) {
      await deleteTransaction(id);
      fetchSummary();
    }
  };

  return (
    <div>
      <PremiumBanner />

      <div className="page-header">
        <h1 className="page-header__title">{t('dashboard')}</h1>
        <p className="page-header__subtitle">
          {summary?.month || 'Your financial overview'}
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          label={t('totalIncome')}
          value={summary?.income || 0}
          icon="📈"
          type="income"
        />
        <StatCard
          label={t('totalExpenses')}
          value={summary?.expense || 0}
          icon="📉"
          type="expense"
        />
        <StatCard
          label={t('balance')}
          value={summary?.balance || 0}
          icon="💰"
          type="balance"
        />
        <StatCard
          label="Transactions"
          value={summary?.categoryBreakdown?.reduce((sum, c) => sum + c.count, 0) || 0}
          icon="📋"
          type="budget"
        />
      </div>

      {/* Recent Transactions */}
      <div className="card" style={{ animationDelay: '0.2s' }}>
        <div className="card__header">
          <h2 className="card__title">{t('recentTransactions')}</h2>
          <Link to="/transactions" className="btn btn--secondary btn--sm">
            {t('viewAll')}
          </Link>
        </div>

        {loading ? (
          <Loader inline />
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">💳</div>
            <h3 className="empty-state__title">{t('noTransactionsYet')}</h3>
            <p className="empty-state__text">
              {t('startAddingFirst')}
            </p>
            <Link to="/transactions" className="btn btn--primary btn--sm">
              {t('addTransaction')}
            </Link>
          </div>
        ) : (
          <div className="transaction-list">
            {transactions.slice(0, 5).map((t) => (
              <TransactionItem
                key={t._id}
                transaction={t}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      {summary?.categoryBreakdown?.length > 0 && (
        <div className="card" style={{ marginTop: 'var(--space-lg)', animationDelay: '0.3s' }}>
          <div className="card__header">
            <h2 className="card__title">{t('topExpenseCategories')}</h2>
          </div>
          <div className="transaction-list">
            {summary.categoryBreakdown.slice(0, 5).map((cat) => (
              <div key={cat._id} className="transaction-item">
                <div className="transaction-item__details">
                  <div className="transaction-item__category">{cat._id}</div>
                  <div className="transaction-item__description">
                    {cat.count} transaction{cat.count > 1 ? 's' : ''}
                  </div>
                </div>
                <div className="transaction-item__meta">
                  <div className="transaction-item__amount transaction-item__amount--expense">
                    -${cat.total.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

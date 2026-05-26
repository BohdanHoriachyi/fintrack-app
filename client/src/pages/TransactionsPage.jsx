import { useEffect, useState, useCallback } from 'react';
import { useTransactions } from '../context/TransactionContext';
import TransactionForm from '../components/Transactions/TransactionForm';
import TransactionList from '../components/Transactions/TransactionList';
import Pagination from '../components/UI/Pagination';
import Modal from '../components/UI/Modal';

export default function TransactionsPage() {
  const { page, pages, total, fetchTransactions, fetchSummary } = useTransactions();
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    page: 1,
    limit: 10,
  });

  const loadTransactions = useCallback(() => {
    const params = { ...filters };
    if (!params.type) delete params.type;
    fetchTransactions(params);
  }, [filters, fetchTransactions]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  const handleFilterChange = (type) => {
    setFilters((prev) => ({ ...prev, type, page: 1 }));
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setFilters((prev) => ({ ...prev, page: 1 }));
    fetchSummary();
    // Small delay to let the backend process
    setTimeout(loadTransactions, 200);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header__row">
          <div>
            <h1 className="page-header__title">Transactions</h1>
            <p className="page-header__subtitle">
              {total} total transaction{total !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            className="btn btn--primary"
            onClick={() => setShowForm(true)}
          >
            + Add Transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: 'var(--space-lg)' }}>
        {['', 'expense', 'income'].map((type) => (
          <button
            key={type}
            className={`btn btn--sm ${
              filters.type === type ? 'btn--primary' : 'btn--secondary'
            }`}
            onClick={() => handleFilterChange(type)}
          >
            {type === '' ? 'All' : type === 'income' ? '📈 Income' : '📉 Expenses'}
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <div className="card">
        <TransactionList />
        <Pagination
          page={page}
          pages={pages}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Add Transaction"
      >
        <TransactionForm onSuccess={handleFormSuccess} />
      </Modal>
    </div>
  );
}

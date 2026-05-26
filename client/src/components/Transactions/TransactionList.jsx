import { useTransactions } from '../../context/TransactionContext';
import TransactionItem from './TransactionItem';
import Loader from '../UI/Loader';

export default function TransactionList() {
  const { transactions, loading, deleteTransaction } = useTransactions();

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await deleteTransaction(id);
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  if (loading) return <Loader />;

  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">💳</div>
        <h3 className="empty-state__title">No transactions yet</h3>
        <p className="empty-state__text">
          Start tracking your finances by adding your first income or expense.
        </p>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      {transactions.map((transaction) => (
        <TransactionItem
          key={transaction._id}
          transaction={transaction}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

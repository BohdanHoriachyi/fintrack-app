import { formatCurrency, formatDate, getCategoryIcon, getCategoryLabel } from '../../utils/formatters';

export default function TransactionItem({ transaction, onDelete }) {
  const { type, category, amount, description, date } = transaction;

  return (
    <div className="transaction-item">
      <div className={`transaction-item__icon transaction-item__icon--${type}`}>
        {getCategoryIcon(category)}
      </div>

      <div className="transaction-item__details">
        <div className="transaction-item__category">
          {getCategoryLabel(category)}
        </div>
        {description && (
          <div className="transaction-item__description">{description}</div>
        )}
      </div>

      <div className="transaction-item__meta">
        <div className={`transaction-item__amount transaction-item__amount--${type}`}>
          {type === 'income' ? '+' : '-'}{formatCurrency(amount)}
        </div>
        <div className="transaction-item__date">{formatDate(date)}</div>
      </div>

      <div className="transaction-item__actions">
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => onDelete(transaction._id)}
          title="Delete transaction"
          aria-label="Delete transaction"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}

import { formatCurrency, getCategoryIcon, getCategoryLabel } from '../../utils/formatters';

export default function BudgetProgress({ budget, onDelete }) {
  const { category, limit, spent, period, percentSpent } = budget;

  const getBarClass = () => {
    if (percentSpent >= 100) return 'budget-card__progress-bar--danger';
    if (percentSpent >= 80) return 'budget-card__progress-bar--warning';
    return 'budget-card__progress-bar--safe';
  };

  return (
    <div className="budget-card">
      <div className="budget-card__header">
        <div>
          <span style={{ marginRight: '0.5rem' }}>{getCategoryIcon(category)}</span>
          <span className="budget-card__category">{getCategoryLabel(category)}</span>
        </div>
        <span className="budget-card__period">{period}</span>
      </div>

      <div className="budget-card__amounts">
        <span className="budget-card__spent">{formatCurrency(spent)}</span>
        <span className="budget-card__limit">of {formatCurrency(limit)}</span>
      </div>

      <div className="budget-card__progress">
        <div
          className={`budget-card__progress-bar ${getBarClass()}`}
          style={{ width: `${Math.min(percentSpent, 100)}%` }}
        />
      </div>

      <div className="budget-card__remaining">
        {percentSpent >= 100 ? (
          <span style={{ color: 'var(--color-danger)' }}>
            Over budget by {formatCurrency(spent - limit)}
          </span>
        ) : (
          <span>{formatCurrency(limit - spent)} remaining ({percentSpent}% used)</span>
        )}
      </div>

      <div className="budget-card__actions">
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => onDelete(budget._id)}
          title="Delete budget"
        >
          🗑️ Remove
        </button>
      </div>
    </div>
  );
}

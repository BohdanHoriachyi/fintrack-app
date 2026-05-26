import { formatCurrency } from '../../utils/formatters';

export default function StatCard({ label, value, icon, type, change }) {
  return (
    <div className={`stat-card stat-card--${type}`}>
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">{formatCurrency(value)}</div>
      {change !== undefined && (
        <div
          className={`stat-card__change ${
            change >= 0 ? 'stat-card__change--up' : 'stat-card__change--down'
          }`}
        >
          {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}% vs last month
        </div>
      )}
    </div>
  );
}

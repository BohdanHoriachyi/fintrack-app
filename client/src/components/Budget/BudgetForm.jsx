import { useState } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { EXPENSE_CATEGORIES } from '../../utils/formatters';
import API from '../../api/axios';

export default function BudgetForm({ onSuccess }) {
  const { addNotification } = useNotifications();
  const [formData, setFormData] = useState({
    category: '',
    limit: '',
    period: 'monthly',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category || !formData.limit) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await API.post('/budgets', {
        ...formData,
        limit: parseFloat(formData.limit),
      });

      addNotification({
        type: 'success',
        title: 'Budget Created',
        message: `Budget for ${formData.category} set to $${parseFloat(formData.limit).toFixed(2)}/${formData.period}.`,
      });

      setFormData({ category: '', limit: '', period: 'monthly' });
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} id="budget-form">
      {error && <div className="alert alert--error">{error}</div>}

      <div className="form-group">
        <label htmlFor="budget-category">Category</label>
        <select
          id="budget-category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="form-select"
          required
        >
          <option value="">Select category...</option>
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.icon} {cat.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="budget-limit">Limit ($)</label>
          <input
            type="number"
            id="budget-limit"
            name="limit"
            value={formData.limit}
            onChange={handleChange}
            className="form-input"
            placeholder="500.00"
            min="1"
            step="0.01"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="budget-period">Period</label>
          <select
            id="budget-period"
            name="period"
            value={formData.period}
            onChange={handleChange}
            className="form-select"
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
        {loading ? (
          <><span className="btn__spinner" /> Creating...</>
        ) : (
          'Create Budget'
        )}
      </button>
    </form>
  );
}

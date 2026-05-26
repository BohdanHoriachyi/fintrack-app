import { useState } from 'react';
import { useTransactions } from '../../context/TransactionContext';
import { useNotifications } from '../../context/NotificationContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/formatters';

export default function TransactionForm({ onSuccess }) {
  const { createTransaction } = useTransactions();
  const { addNotification } = useNotifications();

  const [formData, setFormData] = useState({
    type: 'expense',
    category: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = formData.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // Reset category when type changes
      ...(name === 'type' ? { category: '' } : {}),
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.category) {
      setError('Please select a category');
      return;
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await createTransaction({
        ...formData,
        amount: parseFloat(formData.amount),
      });

      addNotification({
        type: 'success',
        title: 'Transaction Added',
        message: `${formData.type === 'income' ? 'Income' : 'Expense'} of $${parseFloat(formData.amount).toFixed(2)} added successfully.`,
      });

      // Reset form
      setFormData({
        type: formData.type,
        category: '',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });

      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} id="transaction-form">
      {error && <div className="alert alert--error">{error}</div>}

      {/* Type toggle */}
      <div className="form-group">
        <label>Type</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn ${formData.type === 'expense' ? 'btn--danger' : 'btn--secondary'} btn--sm`}
            onClick={() => handleChange({ target: { name: 'type', value: 'expense' } })}
            style={{ flex: 1 }}
          >
            Expense
          </button>
          <button
            type="button"
            className={`btn ${formData.type === 'income' ? 'btn--success' : 'btn--secondary'} btn--sm`}
            onClick={() => handleChange({ target: { name: 'type', value: 'income' } })}
            style={{ flex: 1 }}
          >
            Income
          </button>
        </div>
      </div>

      {/* Category */}
      <div className="form-group">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="form-select"
          required
        >
          <option value="">Select category...</option>
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.icon} {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Amount & Date */}
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="amount">Amount ($)</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="form-input"
            placeholder="0.00"
            min="0.01"
            step="0.01"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>
      </div>

      {/* Description */}
      <div className="form-group">
        <label htmlFor="description">Description (optional)</label>
        <input
          type="text"
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="form-input"
          placeholder="What was this for?"
          maxLength={200}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="btn btn--primary btn--block"
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="btn__spinner" /> Adding...
          </>
        ) : (
          `Add ${formData.type === 'income' ? 'Income' : 'Expense'}`
        )}
      </button>
    </form>
  );
}

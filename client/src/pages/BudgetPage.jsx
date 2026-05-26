import { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import BudgetForm from '../components/Budget/BudgetForm';
import BudgetProgress from '../components/Budget/BudgetProgress';
import Modal from '../components/UI/Modal';
import Loader from '../components/UI/Loader';

export default function BudgetPage() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchBudgets = useCallback(async () => {
    try {
      const { data } = await API.get('/budgets');
      setBudgets(data);
    } catch (err) {
      console.error('Failed to fetch budgets:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this budget?')) {
      try {
        await API.delete(`/budgets/${id}`);
        setBudgets((prev) => prev.filter((b) => b._id !== id));
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    fetchBudgets();
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header__row">
          <div>
            <h1 className="page-header__title">Budgets</h1>
            <p className="page-header__subtitle">
              Set spending limits and track your progress
            </p>
          </div>
          <button className="btn btn--primary" onClick={() => setShowForm(true)}>
            + New Budget
          </button>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : budgets.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state__icon">🎯</div>
            <h3 className="empty-state__title">No budgets set</h3>
            <p className="empty-state__text">
              Create your first budget to start tracking spending limits by category.
            </p>
            <button
              className="btn btn--primary btn--sm"
              onClick={() => setShowForm(true)}
            >
              Create Budget
            </button>
          </div>
        </div>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => (
            <BudgetProgress
              key={budget._id}
              budget={budget}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Create New Budget"
      >
        <BudgetForm onSuccess={handleFormSuccess} />
      </Modal>
    </div>
  );
}

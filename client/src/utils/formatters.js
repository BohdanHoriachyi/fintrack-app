export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateShort(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateInput(dateString) {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}

export function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ');
}

export const EXPENSE_CATEGORIES = [
  { value: 'food', label: 'Food & Dining', icon: '🍔' },
  { value: 'transport', label: 'Transport', icon: '🚗' },
  { value: 'housing', label: 'Housing', icon: '🏠' },
  { value: 'utilities', label: 'Utilities', icon: '💡' },
  { value: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { value: 'healthcare', label: 'Healthcare', icon: '🏥' },
  { value: 'education', label: 'Education', icon: '📚' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️' },
  { value: 'travel', label: 'Travel', icon: '✈️' },
  { value: 'subscriptions', label: 'Subscriptions', icon: '📱' },
  { value: 'insurance', label: 'Insurance', icon: '🛡️' },
  { value: 'savings', label: 'Savings', icon: '🏦' },
  { value: 'other_expense', label: 'Other', icon: '📦' },
];

export const INCOME_CATEGORIES = [
  { value: 'salary', label: 'Salary', icon: '💼' },
  { value: 'freelance', label: 'Freelance', icon: '💻' },
  { value: 'investments', label: 'Investments', icon: '📈' },
  { value: 'rental', label: 'Rental', icon: '🏘️' },
  { value: 'gifts', label: 'Gifts', icon: '🎁' },
  { value: 'other_income', label: 'Other', icon: '💰' },
];

export function getCategoryIcon(category) {
  const all = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  return all.find((c) => c.value === category)?.icon || '📋';
}

export function getCategoryLabel(category) {
  const all = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  return all.find((c) => c.value === category)?.label || capitalizeFirst(category);
}

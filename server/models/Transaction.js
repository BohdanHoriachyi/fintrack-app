const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: [true, 'Please specify transaction type'],
      enum: {
        values: ['income', 'expense'],
        message: 'Type must be either "income" or "expense"',
      },
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      trim: true,
      enum: {
        values: [
          // Income categories
          'salary',
          'freelance',
          'investments',
          'rental',
          'gifts',
          'other_income',
          // Expense categories
          'food',
          'transport',
          'housing',
          'utilities',
          'entertainment',
          'healthcare',
          'education',
          'shopping',
          'travel',
          'subscriptions',
          'insurance',
          'savings',
          'other_expense',
        ],
        message: '{VALUE} is not a valid category',
      },
    },
    amount: {
      type: Number,
      required: [true, 'Please specify an amount'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, type: 1 });
transactionSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);

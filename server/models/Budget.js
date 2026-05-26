const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      trim: true,
    },
    limit: {
      type: Number,
      required: [true, 'Please specify a budget limit'],
      min: [1, 'Limit must be at least 1'],
    },
    spent: {
      type: Number,
      default: 0,
      min: 0,
    },
    period: {
      type: String,
      required: [true, 'Please specify a budget period'],
      enum: {
        values: ['weekly', 'monthly', 'yearly'],
        message: 'Period must be "weekly", "monthly", or "yearly"',
      },
      default: 'monthly',
    },
    startDate: {
      type: Date,
      default: () => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index: one budget per category per user
budgetSchema.index({ user: 1, category: 1 }, { unique: true });

// Virtual: percentage spent
budgetSchema.virtual('percentSpent').get(function () {
  if (this.limit === 0) return 0;
  return Math.round((this.spent / this.limit) * 100);
});

// Virtual: remaining amount
budgetSchema.virtual('remaining').get(function () {
  return Math.max(0, this.limit - this.spent);
});

// Ensure virtuals are included in JSON/Object output
budgetSchema.set('toJSON', { virtuals: true });
budgetSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Budget', budgetSchema);

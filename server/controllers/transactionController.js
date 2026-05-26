const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

// @desc    Get all transactions (with pagination & filters)
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { user: req.user._id };

    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
    }

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    res.json({
      transactions,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get transaction summary (totals)
// @route   GET /api/transactions/summary
// @access  Private
const getTransactionSummary = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const summary = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const income = summary.find((s) => s._id === 'income')?.total || 0;
    const expense = summary.find((s) => s._id === 'expense')?.total || 0;

    // Category breakdown for expenses
    const categoryBreakdown = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({
      income,
      expense,
      balance: income - expense,
      categoryBreakdown,
      month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
  try {
    const { type, category, amount, description, date } = req.body;

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      category,
      amount,
      description,
      date: date || Date.now(),
    });

    // If it's an expense, update the related budget
    if (type === 'expense') {
      const budget = await Budget.findOne({
        user: req.user._id,
        category,
        isActive: true,
      });

      if (budget) {
        budget.spent += amount;
        await budget.save();

        // Emit socket event if budget threshold reached
        const io = req.app.get('io');
        if (io) {
          const percentSpent = (budget.spent / budget.limit) * 100;

          if (percentSpent >= 100) {
            io.to(req.user._id.toString()).emit('budget:exceeded', {
              category,
              limit: budget.limit,
              spent: budget.spent,
              message: `Budget exceeded for ${category}! Spent $${budget.spent.toFixed(2)} of $${budget.limit.toFixed(2)} limit.`,
            });
          } else if (percentSpent >= 80) {
            io.to(req.user._id.toString()).emit('budget:warning', {
              category,
              limit: budget.limit,
              spent: budget.spent,
              percentSpent: Math.round(percentSpent),
              message: `Warning: ${Math.round(percentSpent)}% of your ${category} budget used ($${budget.spent.toFixed(2)} / $${budget.limit.toFixed(2)}).`,
            });
          }
        }
      }

      // Emit transaction:created for real-time sync
      const io = req.app.get('io');
      if (io) {
        io.to(req.user._id.toString()).emit('transaction:created', transaction);
      }
    }

    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const oldAmount = transaction.amount;
    const oldCategory = transaction.category;
    const oldType = transaction.type;

    // Update fields
    transaction.type = req.body.type || transaction.type;
    transaction.category = req.body.category || transaction.category;
    transaction.amount = req.body.amount ?? transaction.amount;
    transaction.description = req.body.description ?? transaction.description;
    transaction.date = req.body.date || transaction.date;

    const updated = await transaction.save();

    // Update budget if expense category/amount changed
    if (oldType === 'expense') {
      const oldBudget = await Budget.findOne({
        user: req.user._id,
        category: oldCategory,
        isActive: true,
      });
      if (oldBudget) {
        oldBudget.spent = Math.max(0, oldBudget.spent - oldAmount);
        await oldBudget.save();
      }
    }

    if (updated.type === 'expense') {
      const newBudget = await Budget.findOne({
        user: req.user._id,
        category: updated.category,
        isActive: true,
      });
      if (newBudget) {
        newBudget.spent += updated.amount;
        await newBudget.save();
      }
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Update budget if expense
    if (transaction.type === 'expense') {
      const budget = await Budget.findOne({
        user: req.user._id,
        category: transaction.category,
        isActive: true,
      });
      if (budget) {
        budget.spent = Math.max(0, budget.spent - transaction.amount);
        await budget.save();
      }
    }

    await transaction.deleteOne();

    res.json({ message: 'Transaction removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTransactions,
  getTransactionSummary,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};

const Budget = require('../models/Budget');

// @desc    Get all budgets for current user
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user._id, isActive: true })
      .sort({ category: 1 })
      .lean({ virtuals: true });

    res.json(budgets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new budget
// @route   POST /api/budgets
// @access  Private
const createBudget = async (req, res) => {
  try {
    const { category, limit, period } = req.body;

    // Check for duplicate budget category
    const existing = await Budget.findOne({
      user: req.user._id,
      category,
    });

    if (existing) {
      return res
        .status(400)
        .json({ message: `Budget for "${category}" already exists` });
    }

    const budget = await Budget.create({
      user: req.user._id,
      category,
      limit,
      period: period || 'monthly',
    });

    res.status(201).json(budget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    budget.limit = req.body.limit ?? budget.limit;
    budget.period = req.body.period || budget.period;
    budget.isActive = req.body.isActive ?? budget.isActive;

    const updated = await budget.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    await budget.deleteOne();
    res.json({ message: 'Budget removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset budget spent amounts (for new period)
// @route   POST /api/budgets/reset
// @access  Private
const resetBudgets = async (req, res) => {
  try {
    await Budget.updateMany(
      { user: req.user._id, isActive: true },
      { $set: { spent: 0 } }
    );

    res.json({ message: 'All budgets reset to 0' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  resetBudgets,
};

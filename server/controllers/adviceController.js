const Transaction = require('../models/Transaction');

// @desc    Get basic investment advice
// @route   GET /api/advice
// @access  Private
const getBasicAdvice = async (req, res) => {
  try {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);

    // Aggregate user's financial data
    const financialData = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: threeMonthsAgo },
        },
      },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
        },
      },
    ]);

    // Calculate totals
    let totalIncome = 0;
    let totalExpense = 0;
    const expenseByCategory = {};

    financialData.forEach((item) => {
      if (item._id.type === 'income') {
        totalIncome += item.total;
      } else {
        totalExpense += item.total;
        expenseByCategory[item._id.category] = {
          total: item.total,
          count: item.count,
          avg: item.avgAmount,
        };
      }
    });

    const savingsRate = totalIncome > 0
      ? ((totalIncome - totalExpense) / totalIncome) * 100
      : 0;

    // Generate personalized advice
    const advice = [];

    // Savings rate advice
    if (savingsRate < 10) {
      advice.push({
        id: 'savings-critical',
        type: 'warning',
        title: 'Low Savings Rate',
        description: `Your savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend saving at least 20% of your income. Consider reviewing your expenses and finding areas to cut back.`,
        priority: 'high',
        icon: '⚠️',
      });
    } else if (savingsRate < 20) {
      advice.push({
        id: 'savings-improve',
        type: 'tip',
        title: 'Improve Your Savings',
        description: `Your savings rate is ${savingsRate.toFixed(1)}%. You're on the right track! Try to reach the 20% target by automating transfers to a savings account.`,
        priority: 'medium',
        icon: '💡',
      });
    } else {
      advice.push({
        id: 'savings-great',
        type: 'success',
        title: 'Great Savings Habit!',
        description: `Your savings rate is ${savingsRate.toFixed(1)}%. Excellent! Consider putting your extra savings into low-cost index funds or a high-yield savings account.`,
        priority: 'low',
        icon: '🎉',
      });
    }

    // Top expense categories advice
    const sortedExpenses = Object.entries(expenseByCategory)
      .sort(([, a], [, b]) => b.total - a.total)
      .slice(0, 3);

    if (sortedExpenses.length > 0) {
      const topCategory = sortedExpenses[0];
      const percentOfExpense = totalExpense > 0
        ? ((topCategory[1].total / totalExpense) * 100).toFixed(1)
        : 0;

      advice.push({
        id: 'top-expense',
        type: 'info',
        title: 'Biggest Expense Category',
        description: `"${topCategory[0]}" accounts for ${percentOfExpense}% of your expenses ($${topCategory[1].total.toFixed(2)} over 3 months). Review if there are opportunities to reduce spending here.`,
        priority: 'medium',
        icon: '📊',
      });
    }

    // Emergency fund advice
    const monthlyExpense = totalExpense / 3;
    advice.push({
      id: 'emergency-fund',
      type: 'tip',
      title: 'Emergency Fund Check',
      description: `Based on your average monthly expenses of $${monthlyExpense.toFixed(2)}, you should aim for an emergency fund of $${(monthlyExpense * 6).toFixed(2)} (6 months of expenses).`,
      priority: 'medium',
      icon: '🏦',
    });

    // 50/30/20 rule advice
    if (totalIncome > 0) {
      const needsPercent = (totalExpense / totalIncome) * 100;
      advice.push({
        id: 'budget-rule',
        type: 'info',
        title: '50/30/20 Budget Rule',
        description: `You're spending ${needsPercent.toFixed(1)}% of your income. The 50/30/20 rule suggests: 50% on needs, 30% on wants, and 20% on savings. Track your categories to see how you align.`,
        priority: 'low',
        icon: '📐',
      });
    }

    // If no data at all
    if (financialData.length === 0) {
      advice.push({
        id: 'get-started',
        type: 'info',
        title: 'Start Tracking Your Finances',
        description: 'Add your first transactions to get personalized financial advice. The more data we have, the better our recommendations will be!',
        priority: 'high',
        icon: '🚀',
      });
    }

    res.json({
      advice: advice.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }),
      summary: {
        totalIncome,
        totalExpense,
        savingsRate: savingsRate.toFixed(1),
        periodMonths: 3,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get premium investment advice
// @route   GET /api/advice/premium
// @access  Private + Premium
const getPremiumAdvice = async (req, res) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

    const financialData = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            type: '$type',
            month: { $month: '$date' },
            year: { $year: '$date' },
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Monthly trend analysis
    const monthlyData = {};
    financialData.forEach((item) => {
      const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      if (!monthlyData[key]) {
        monthlyData[key] = { income: 0, expense: 0 };
      }
      monthlyData[key][item._id.type] = item.total;
    });

    const months = Object.entries(monthlyData).sort(([a], [b]) => a.localeCompare(b));

    const premiumAdvice = [];

    // Trend analysis
    if (months.length >= 2) {
      const recentMonth = months[months.length - 1];
      const previousMonth = months[months.length - 2];

      const expenseTrend =
        recentMonth[1].expense > 0 && previousMonth[1].expense > 0
          ? ((recentMonth[1].expense - previousMonth[1].expense) / previousMonth[1].expense) * 100
          : 0;

      premiumAdvice.push({
        id: 'expense-trend',
        type: expenseTrend > 10 ? 'warning' : 'success',
        title: 'Expense Trend Analysis',
        description: expenseTrend > 0
          ? `Your expenses increased by ${expenseTrend.toFixed(1)}% compared to last month. Monitor discretionary spending to keep your budget on track.`
          : `Your expenses decreased by ${Math.abs(expenseTrend).toFixed(1)}% compared to last month. Great job controlling your spending!`,
        priority: 'high',
        icon: '📈',
        premium: true,
      });
    }

    // Investment allocation advice
    const totalIncome = months.reduce((sum, [, data]) => sum + data.income, 0);
    const totalExpense = months.reduce((sum, [, data]) => sum + data.expense, 0);
    const monthlySavings = (totalIncome - totalExpense) / Math.max(months.length, 1);

    if (monthlySavings > 0) {
      premiumAdvice.push({
        id: 'investment-allocation',
        type: 'tip',
        title: 'Recommended Investment Allocation',
        description: `Based on your average monthly savings of $${monthlySavings.toFixed(2)}, consider this allocation:
• 60% — Low-cost index funds (S&P 500, Total Market)
• 20% — International diversification (VXUS, IXUS)
• 10% — Bonds for stability (BND, AGG)
• 10% — Emergency fund / Cash reserves`,
        priority: 'high',
        icon: '💰',
        premium: true,
      });

      // Dollar-cost averaging
      premiumAdvice.push({
        id: 'dca-strategy',
        type: 'tip',
        title: 'Dollar-Cost Averaging Strategy',
        description: `Set up automatic investments of $${(monthlySavings * 0.6).toFixed(2)}/month into index funds. DCA reduces the impact of market volatility and builds wealth consistently over time.`,
        priority: 'medium',
        icon: '🔄',
        premium: true,
      });
    }

    // Tax optimization
    premiumAdvice.push({
      id: 'tax-optimization',
      type: 'info',
      title: 'Tax-Advantaged Accounts',
      description: `Maximize your tax-advantaged accounts before investing in taxable accounts:
1. 401(k) up to employer match (free money!)
2. Roth IRA ($7,000/year limit for 2024)
3. HSA if eligible ($4,150/year individual)
4. Then taxable brokerage accounts`,
      priority: 'medium',
      icon: '🏛️',
      premium: true,
    });

    // Debt payoff strategy
    premiumAdvice.push({
      id: 'debt-strategy',
      type: 'info',
      title: 'Debt Payoff Strategy',
      description: `If you have debt, use the Avalanche method: pay minimums on all debts, then put extra money toward the highest-interest debt first. This mathematically saves the most on interest.`,
      priority: 'low',
      icon: '🎯',
      premium: true,
    });

    res.json({
      advice: premiumAdvice,
      monthlyTrend: months.map(([month, data]) => ({
        month,
        income: data.income,
        expense: data.expense,
        savings: data.income - data.expense,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBasicAdvice, getPremiumAdvice };

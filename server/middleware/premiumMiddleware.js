const premiumOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  const isPremiumActive = req.user.isPremium && 
    (!req.user.premiumExpiresAt || new Date() < req.user.premiumExpiresAt);

  if (!isPremiumActive) {
    return res.status(403).json({
      message: 'Premium subscription required',
      upgradeUrl: '/premium',
    });
  }

  next();
};

module.exports = { premiumOnly };

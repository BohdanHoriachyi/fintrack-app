const User = require('../models/User');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payments/create-checkout
// @access  Private
const createCheckoutSession = async (req, res) => {
  try {
    let stripe;
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey || stripeKey === 'sk_test_placeholder') {
      return res.status(503).json({
        message: 'Payment service not configured. Set STRIPE_SECRET_KEY in .env',
      });
    }

    try {
      stripe = require('stripe')(stripeKey);
    } catch (e) {
      return res.status(503).json({
        message: 'Payment service not configured. Set STRIPE_SECRET_KEY in .env',
      });
    }

    const user = await User.findById(req.user._id);

    if (user.isPremiumActive()) {
      return res.status(400).json({ message: 'You already have an active Premium subscription' });
    }

    // Create or retrieve Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user._id.toString() },
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.CLIENT_URL}/premium/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/premium?canceled=true`,
      metadata: {
        userId: user._id.toString(),
      },
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Stripe Error:', error.message);
    res.status(500).json({ message: 'Payment processing error' });
  }
};

// @desc    Handle Stripe Webhook
// @route   POST /api/payments/webhook
// @access  Public (Stripe only)
const handleWebhook = async (req, res) => {
  let stripe;
  try {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  } catch (e) {
    return res.status(503).json({ message: 'Stripe not configured' });
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const userId = session.metadata.userId;

      if (userId) {
        const user = await User.findById(userId);
        if (user) {
          user.isPremium = true;
          user.premiumExpiresAt = new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
          );
          await user.save();
          console.log(`✅ Premium activated for user: ${user.email}`);
        }
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      const customer = await stripe.customers.retrieve(subscription.customer);
      const userId = customer.metadata?.userId;

      if (userId) {
        const user = await User.findById(userId);
        if (user) {
          user.isPremium = false;
          user.premiumExpiresAt = null;
          await user.save();
          console.log(`⚠️ Premium deactivated for user: ${user.email}`);
        }
      }
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
};

// @desc    Get premium status
// @route   GET /api/payments/status
// @access  Private
const getPremiumStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      isPremium: user.isPremiumActive(),
      premiumExpiresAt: user.premiumExpiresAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createCheckoutSession, handleWebhook, getPremiumStatus };

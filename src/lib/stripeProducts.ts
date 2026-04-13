// Centralized Stripe product/price reference
// Keep in sync with Stripe Dashboard

// Founding Membership pricing constants
export const FOUNDING_MEMBERSHIP_INTRO_PRICE_CENTS = 149700; // $1,497 for first 100
export const FOUNDING_MEMBERSHIP_STANDARD_PRICE_CENTS = 299700; // $2,997 after first 100
export const FOUNDING_MEMBERSHIP_INTRO_LIMIT = 100; // First 100 get intro price

export const STRIPE_PRODUCTS = {
  founding_membership: {
    productId: 'prod_U7MqDiPzrSBC1n',
    priceId: 'price_1T986s3fNROcKl4RB3TwnooV',
    name: 'Founding Membership',
    description: 'Lifetime founding membership with 0% transaction fees',
    introPriceCents: FOUNDING_MEMBERSHIP_INTRO_PRICE_CENTS,
    standardPriceCents: FOUNDING_MEMBERSHIP_STANDARD_PRICE_CENTS,
    introLimit: FOUNDING_MEMBERSHIP_INTRO_LIMIT,
  },
  circle_pro: {
    productId: 'prod_U7MqiHd8DunWHG',
    priceId: 'price_1T986q3fNROcKl4RMy4E2fw1',
    name: 'Circle Pro Upgrade',
    priceCents: 9700,
    interval: 'year' as const,
    description: '1-year Circle Pro upgrade with advanced features',
  },
  starter_plan: {
    productId: 'prod_U7MqNr6HS02T4i',
    priceId: 'price_1T986p3fNROcKl4R7L5pTd3p',
    name: 'Basic Circle Upgrade',
    priceCents: 700,
    interval: 'month' as const,
  },
  pro_plan: {
    productId: 'prod_U7MqiHd8DunWHG',
    priceId: 'price_1T986q3fNROcKl4RMy4E2fw1',
    name: 'Professional Circle Upgrade',
    priceCents: 9700,
    interval: 'month' as const,
  },
  mentor_website: {
    productId: 'prod_TqbMWMUT8MuYSS',
    name: 'Mentor Website',
  },
} as const;

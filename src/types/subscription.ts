// Freemium Pricing Model Types

export type SubscriptionPlan = 'free' | 'starter' | 'pro' | 'founding_member';

export interface PlanDetails {
  id: SubscriptionPlan;
  name: string;
  price: number; // Monthly price in dollars
  priceLabel: string;
  transactionFee: number; // Percentage
  canMonetize: boolean;
  description: string;
  highlights: string[];
  stripePriceId?: string;
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionPlan, PlanDetails> = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    priceLabel: 'Free forever',
    transactionFee: 0,
    canMonetize: false,
    description: 'Perfect for getting started and exploring',
    highlights: [
      'Unlimited circles',
      'Unlimited members per circle',
      'Basic features included',
      'Cannot charge for memberships'
    ]
  },
  starter: {
    id: 'starter',
    name: 'Basic Circle Upgrade',
    price: 7,
    priceLabel: '$7/month',
    transactionFee: 7,
    canMonetize: true,
    description: 'Entry level mentor circle upgrade',
    highlights: [
      'Unlock paid circle memberships',
      '7% transaction fee',
      'Unlimited circles',
      'All free features'
    ],
    stripePriceId: 'price_1T986p3fNROcKl4R7L5pTd3p'  // Live mode Starter price
  },
  pro: {
    id: 'pro',
    name: 'Professional Circle Upgrade',
    price: 97,
    priceLabel: '$97/month',
    transactionFee: 2.7,
    canMonetize: true,
    description: 'Higher level mentor upgrade with stronger business positioning',
    highlights: [
      'Only 2.7% transaction fee',
      'Best for high-volume circles',
      'Priority support',
      'All free features'
    ],
    stripePriceId: 'price_1T986q3fNROcKl4RMy4E2fw1'  // Live mode Pro price
  },
  founding_member: {
    id: 'founding_member',
    name: 'Founding Member',
    price: 1497,
    priceLabel: '$1,497 (intro) / $2,997 standard',
    transactionFee: 0,
    canMonetize: true,
    description: 'Lifetime access, zero fees, all future features',
    highlights: [
      'One-time payment, lifetime access',
      '0% transaction fee forever',
      'All current & future features FREE',
      'Unlimited storage',
      'Exclusive founding member badge',
      'First 100 at $1,497 introductory price'
    ],
    stripePriceId: 'price_1T986s3fNROcKl4RB3TwnooV'
  }
};

export interface FeatureSubscription {
  id: string;
  userId: string;
  featureName: string;
  featurePriceCents: number;
  billingCycle: 'monthly' | 'yearly';
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  stripeSubscriptionId?: string;
  stripePriceId?: string;
  startedAt: string;
  currentPeriodEnd?: string;
  cancelledAt?: string;
}

export interface AvailableFeature {
  id: string;
  featureKey: string;
  name: string;
  description?: string;
  monthlyPriceCents: number;
  yearlyPriceCents?: number;
  category: string;
  isActive: boolean;
  isFoundingMemberIncluded: boolean;
  sortOrder: number;
}

export interface StorageTier {
  id: string;
  name: string;
  storageBytes: number;
  monthlyPriceCents: number;
  stripePriceId?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface CircleTransaction {
  id: string;
  mentorId: string;
  finderId: string;
  circleId: string;
  grossAmountCents: number;
  platformFeePercentage: number;
  platformFeeCents: number;
  mentorPayoutCents: number;
  stripePaymentIntentId?: string;
  stripeTransferId?: string;
  payoutStatus: 'pending' | 'processing' | 'completed' | 'failed';
  transactionType: 'subscription' | 'one_time';
  createdAt: string;
}

// Helper functions
export function formatStorageSize(bytes: number | null): string {
  if (bytes === null) return 'Unlimited';
  
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) {
    return `${gb.toFixed(0)} GB`;
  }
  
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
}

export function calculateBreakeven(monthlyRevenue: number): SubscriptionPlan {
  // Free plan: can't monetize
  if (monthlyRevenue === 0) return 'free';
  
  // Starter ($7/month + 7% fee) vs Pro ($97/month + 2.7% fee)
  // Breakeven: $7 + 0.07 * revenue = $97 + 0.027 * revenue
  // Solving: revenue * (0.07 - 0.027) = 97 - 7
  // revenue * 0.043 = 90
  // revenue = 90 / 0.043 = ~$2,093
  
  const starterCost = 7 + (monthlyRevenue * 0.07);
  const proCost = 97 + (monthlyRevenue * 0.027);
  
  if (starterCost <= proCost) {
    return 'starter';
  }
  
  return 'pro';
}

export function calculateMonthlyCosts(
  plan: SubscriptionPlan,
  monthlyRevenue: number
): { subscriptionFee: number; transactionFees: number; total: number; netRevenue: number } {
  const planDetails = SUBSCRIPTION_PLANS[plan];
  
  if (!planDetails.canMonetize) {
    return { subscriptionFee: 0, transactionFees: 0, total: 0, netRevenue: 0 };
  }
  
  const subscriptionFee = plan === 'founding_member' ? 0 : planDetails.price;
  const transactionFees = monthlyRevenue * (planDetails.transactionFee / 100);
  const total = subscriptionFee + transactionFees;
  const netRevenue = monthlyRevenue - total;
  
  return { subscriptionFee, transactionFees, total, netRevenue };
}
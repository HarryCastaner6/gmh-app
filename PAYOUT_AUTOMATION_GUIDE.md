# Affiliate Payout Automation System

## Overview
This system automates affiliate commission payouts for FindYourMentor using Stripe Connect, ensuring affiliates receive their commissions promptly and transparently.

## Commission Structure

### 2-Tier Affiliate Commissions

| Affiliate Type     | Tier 1 (Direct Referral) | Tier 2 (Referral's Referral) |
|--------------------|--------------------------|-----------------------------|
| Regular Affiliate  | 10%                      | 5%                          |
| Founding Member    | 20%                      | 10%                         |

**How tiers work:**
- **Tier 1 (Direct):** User A refers User B → User B purchases → User A earns Tier 1 commission
- **Tier 2 (Indirect):** User A referred User B, User B refers User C → User C purchases → User A earns Tier 2 commission, User B earns Tier 1 commission

Tier depth is limited to 2 levels only.

## Payout Method: Stripe Connect Only

All affiliate payouts are processed exclusively through Stripe Connect. Affiliates must complete Stripe Connect onboarding to receive commissions. This ensures:
- Instant transfers to connected accounts
- Full audit trail via Stripe Dashboard
- No manual bank transfers or checks
- Automated tax reporting (1099-K)

## Key Features

### 1. Automatic Affiliate Registration
Every new user is automatically registered as an affiliate upon signup. Affiliate flags (`is_pap_affiliate`, `pap_affiliate_id`, `pap_refid`) are set during profile creation.

### 2. 2-Tier Commission Tracking
The `track-affiliate-conversion` edge function:
1. Finds the direct referrer (Tier 1) via `affiliate_referrals`
2. Calculates Tier 1 commission based on referrer's membership type
3. Looks up the referrer's referrer (Tier 2) via the same table
4. Calculates Tier 2 commission based on the Tier 2 referrer's membership type
5. Creates commission records for both tiers

### 3. Stripe Connect Payouts
The `process-affiliate-payouts` edge function:
1. Fetches all pending payout requests
2. Looks up each affiliate's `stripe_connect_account_id`
3. Creates a Stripe Transfer to the connected account
4. Marks the payout as completed with the transfer ID
5. Sends email notification

## Database Structure

### Tables
1. **affiliate_commissions**
   - `commission_type`: 'direct' (tier 1) or 'second_tier' (tier 2)
   - `commission_rate`: The rate applied (0.05, 0.10, 0.20)
   - `commission_amount_cents`: Calculated commission amount
   - `status`: pending, paid

2. **affiliate_payout_requests**
   - Minimum amount: $50.00 (5000 cents)
   - Statuses: pending, processing, completed, failed

3. **affiliate_referrals**
   - Links referred users to their referrers
   - Used to trace the 2-tier referral chain

## Usage

### For Affiliates
1. Complete Stripe Connect onboarding
2. Share referral link
3. Earn commissions on direct referrals (Tier 1) and their referrals (Tier 2)
4. Request payout when $50+ pending
5. Receive funds directly to connected Stripe account

### For Admins
1. Navigate to `/admin/payouts`
2. View commission summary with tier breakdowns
3. Click "Process Payouts" to batch-process via Stripe Connect
4. Monitor failed payouts (usually missing Stripe Connect accounts)

## Security
- RLS policies ensure users only see their own commission data
- Admin-only access to payout processing
- Stripe transfer IDs for audit trail
- Minimum $50 payout threshold

## Integration Notes
- Stripe API version: 2025-08-27.basil
- Requires STRIPE_SECRET_KEY in Supabase secrets
- Affiliates need `stripe_connect_account_id` on their profile
- Edge functions deploy automatically with code changes

# Alpha Phase Configuration Guide

## Overview

Find Your Mentor (FYM) now has comprehensive pre-launch access control implemented to ensure only RSVP/waitlist signups are allowed during the alpha phase, preventing premature full account creation.

## Current Status

**✅ ALPHA PHASE IS ACTIVE** - All signup attempts redirect to RSVP/waitlist

## What's Implemented

### 1. Centralized Alpha Configuration
- **Location**: `src/lib/alpha-config.ts`
- **Primary Control**: `IS_ALPHA_PHASE: true`
- **RSVP Redirect**: All signups redirect to `/events/sept16-rsvp`
- **Launch Date**: Set to `2024-09-24T21:00:00Z`

### 2. Protected Signup Routes
All signup entry points now enforce alpha restrictions:

- ✅ `/signup` - Standard signup page
- ✅ `/enhanced-signup` - Enhanced signup flow  
- ✅ `/mentor-registration` - Comprehensive mentor signup
- ✅ `/affiliate-signup` - Affiliate signup
- ✅ `/founding-member-registration` - Founding member registration

### 3. Updated Navigation Components
Components that previously linked to signup now redirect to RSVP:

- ✅ `PostAlphaRegistrationSection` - All signup buttons redirect to RSVP
- ✅ `PricingSection` - Signup CTAs redirect to RSVP
- ✅ `WhoItsForSection` - User type signups redirect to RSVP
- ✅ Homepage banner buttons redirect to RSVP

### 4. Alpha Phase Indicators
- ✅ `AlphaBanner` component shows alpha status site-wide
- ✅ Clear loading screens with alpha messaging during redirects
- ✅ Consistent "Join RSVP" messaging across all blocked signup attempts

### 5. Exception Handling
- ✅ Founding member signups still allowed (pre-approved users)
- ✅ Admin panel remains accessible
- ✅ Existing user logins continue to work
- ✅ RSVP/waitlist functionality remains fully operational

## How to Disable Alpha Phase (When Ready for Launch)

### Option 1: Quick Disable (Recommended for Launch Day)
Edit `src/lib/alpha-config.ts`:
```typescript
export const ALPHA_CONFIG = {
  IS_ALPHA_PHASE: false,  // Change from true to false
  // ... rest stays the same
}
```

### Option 2: Automatic Launch (Set and Forget)
The system automatically checks the launch date. Update the date in `src/lib/alpha-config.ts`:
```typescript
ALPHA_LAUNCH_DATE: new Date('2024-09-24T21:00:00Z'), // Update this date
```

### Option 3: Environment-Based Control (Production Ready)
For production deployments, consider making this environment-controlled:
```typescript
IS_ALPHA_PHASE: process.env.NODE_ENV === 'production' ? false : true,
```

## Verification Checklist

When alpha phase is **DISABLED**, verify:

- [ ] `/signup` allows full account creation
- [ ] `/mentor-registration` allows mentor applications  
- [ ] Navigation buttons redirect to actual signup pages
- [ ] Alpha banner disappears from site
- [ ] No unwanted redirects to RSVP page
- [ ] All user flows work normally

## Admin Access During Alpha

Admins can still:
- ✅ Access admin panel (`/admin`)
- ✅ Manage users and RSVPs
- ✅ View analytics and reports
- ✅ Approve waitlist members
- ✅ Test all functionality

## RSVP Data Collection

During alpha phase, all user interest is captured via:
- Event RSVPs in `event_rsvps` table
- Alpha waitlist in `alpha_waitlist` table  
- Comprehensive analytics for launch planning

## Technical Implementation Details

### Files Modified:
- `src/lib/alpha-config.ts` - Central configuration
- `src/pages/Signup.tsx` - Standard signup page
- `src/pages/ComprehensiveSignup.tsx` - Mentor registration
- `src/components/sections/EnhancedSignupFlow.tsx` - Enhanced signup
- `src/components/sections/PostAlphaRegistrationSection.tsx` - Navigation
- `src/components/sections/PricingSection.tsx` - Pricing CTAs
- `src/components/sections/WhoItsForSection.tsx` - User type selections
- `src/pages/Index.tsx` - Homepage banner
- `src/components/sections/AlphaBanner.tsx` - Alpha indicator (new)
- `src/components/ui/alpha-phase-guard.tsx` - Reusable guard component (new)

### Key Functions:
- `isAlphaPhase()` - Check if alpha is active
- `shouldRedirectToRSVP()` - Determine if redirect needed  
- `getAlphaRedirectUrl()` - Get RSVP redirect URL

## Future Enhancements

Consider adding:
- [ ] A/B testing for different RSVP messages
- [ ] Granular feature flags for specific signup types
- [ ] Analytics tracking for blocked signup attempts
- [ ] Email notifications for launch day
- [ ] Automated social media announcements

## Support & Questions

For technical questions about alpha configuration:
- Check console logs for redirect behavior
- Verify `alpha-config.ts` settings
- Test both alpha enabled/disabled states
- Monitor RSVP conversion rates

---

**🚨 IMPORTANT**: When ready for public launch, remember to update `IS_ALPHA_PHASE: false` in `src/lib/alpha-config.ts`!
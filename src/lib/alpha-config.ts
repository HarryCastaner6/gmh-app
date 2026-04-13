// ALPHA Phase Configuration (Phase 1)
// This centralizes all pre-launch access control

export const ALPHA_CONFIG = {
  // Set to true to enforce pre-registration-only mode (no full account creation)
  IS_ALPHA_PHASE: false,
  
  // RSVP redirect URL for all signup attempts during ALPHA phase
  RSVP_REDIRECT_URL: "/events/alpha-launch",
  
  // Full platform launch date (when full access will be enabled)
  ALPHA_LAUNCH_DATE: new Date('2025-11-09T21:00:00Z'),
  
  // Pre-launch message
  ALPHA_MESSAGE: "FYM is in ALPHA Phase. Pre-register now to be notified when full registration opens!",
  
  // Founding members who can bypass alpha restrictions
  // (These would be managed through the alpha_approvals table)
  BYPASS_ALPHA_FOR_APPROVED_USERS: true
} as const;

export const isAlphaPhase = () => ALPHA_CONFIG.IS_ALPHA_PHASE;

export const shouldRedirectToRSVP = () => {
  if (!ALPHA_CONFIG.IS_ALPHA_PHASE) return false;
  
  // Check if we're past the launch date
  const now = new Date();
  const launchDate = ALPHA_CONFIG.ALPHA_LAUNCH_DATE;
  
  return now < launchDate;
};

export const getAlphaRedirectUrl = () => ALPHA_CONFIG.RSVP_REDIRECT_URL;
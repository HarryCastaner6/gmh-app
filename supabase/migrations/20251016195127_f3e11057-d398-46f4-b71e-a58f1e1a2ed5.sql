-- Fix swapped email and name in founding member invitation
UPDATE founding_member_invitations
SET 
  recipient_email = 'themindscapesmedia@gmail.com',
  recipient_name = 'Kyle Pernell'
WHERE id = '94a7dace-c1a1-40df-9b52-e28fa5ffc5bb';
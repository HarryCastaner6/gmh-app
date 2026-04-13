-- Remove test event RSVPs
DELETE FROM event_rsvps 
WHERE email IN (
  'admin@test8.com',
  'Lilianac@test.com',
  'test@email4.com',
  'test@email3.com',
  'test@email2.com',
  'test@email1.com',
  'test@email.com',
  'testreferral@example.com',
  'sophiaerik@thynx.io'
) OR (email = 'sophiaerik@me.com' AND full_name = 'test');

-- Remove test founding member profiles
DELETE FROM profiles 
WHERE email IN (
  'lilianac123@test.com',
  'liliana2@gmail.com',
  'liliana4@test1.com'
) AND is_founding_member = true;
-- Unlock Sophia Erik accounts with full access
UPDATE profiles SET 
  is_mentor = true,
  is_founding_member = true,
  account_type = 'mentor',
  membership_type = 'founding'
WHERE id IN (
  '906b92e9-05b5-4949-930a-5ff457fa0a65',  -- sophiaerik@me.com
  '7a720644-3197-42a4-ae82-0afcff63762b',  -- sophiaerik@gmail.com
  'db548962-80b9-4d96-be2f-670233c2f622'   -- sophia@findyourmentor.com
);

-- Unlock Lori Falk accounts with full access
UPDATE profiles SET 
  is_mentor = true,
  is_founding_member = true,
  account_type = 'mentor',
  membership_type = 'founding'
WHERE id IN (
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3',  -- lori@head2hearthealing.com
  'afdd6efd-4c21-408f-a781-1160e2c78bd5'   -- lori.falk@me.com
);
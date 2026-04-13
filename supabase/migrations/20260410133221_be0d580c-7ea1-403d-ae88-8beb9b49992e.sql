-- Remove founding member status from internal leadership team
-- Sophia Erik (Founder & CEO)
UPDATE public.profiles 
SET is_founding_member = false, 
    founding_member_number = NULL, 
    founding_member_wave = NULL
WHERE id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100';

-- Lori Daniel Falk (Co-Founder & CCO)
UPDATE public.profiles 
SET is_founding_member = false, 
    founding_member_number = NULL, 
    founding_member_wave = NULL
WHERE id = '5057c1b4-bf20-45a0-8be8-5d26e99fdc64';

-- Also clean up Lori's duplicate accounts
UPDATE public.profiles 
SET is_founding_member = false, 
    founding_member_number = NULL, 
    founding_member_wave = NULL
WHERE id IN ('9438b298-37dd-44d6-9b70-b59041bc5b73', 'c6ec58a1-344c-4269-a3b9-9f69991a8cc3');
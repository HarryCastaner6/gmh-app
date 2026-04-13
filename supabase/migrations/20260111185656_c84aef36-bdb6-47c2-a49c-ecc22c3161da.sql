-- Update founder Harry Castaner's image to the one from the duplicate profile
UPDATE public.founders 
SET image_url = '/lovable-uploads/harry-castaner.jpg'
WHERE id = '9e1247e3-a5b5-432a-acac-f52be2de4fea';

-- Link the founder to the profile that will remain (using the duplicate's profile as reference for the founder)
UPDATE public.founders
SET user_id = '47aedf61-3536-4c9e-9445-d04672d998ef'
WHERE id = '9e1247e3-a5b5-432a-acac-f52be2de4fea';

-- The Founding Members Circle stays with Harry Castaner (guide_id already is 47aedf61-3536-4c9e-9445-d04672d998ef)
-- So we keep the circle assignment as-is, and keep the profile

-- No deletion needed since we're keeping Harry Castaner's profile and linking it to the founder entry
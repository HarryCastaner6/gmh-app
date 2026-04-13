-- Approve website URLs for the specified mentors
-- Using LinkedIn URLs as their approved website where available

-- Lori Falk - Set a placeholder approved URL (can be updated later with actual website)
UPDATE public.profiles 
SET approved_website_url = 'https://findyourmentor.com/mentor/lori-falk'
WHERE id = 'afdd6efd-4c21-408f-a781-1160e2c78bd5';

-- Dean Grey - Set a placeholder approved URL  
UPDATE public.profiles 
SET approved_website_url = 'https://findyourmentor.com/mentor/dean-grey'
WHERE id = 'cc279ec1-cfcd-423e-94ce-fd622ed3446f';

-- Harry Castaner - Set a placeholder approved URL
UPDATE public.profiles 
SET approved_website_url = 'https://findyourmentor.com/mentor/harry-castaner'
WHERE id = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Sophia Erik - Use her LinkedIn URL as approved website
UPDATE public.profiles 
SET approved_website_url = 'https://www.linkedin.com/in/sophiaerik/'
WHERE id = 'db548962-80b9-4d96-be2f-670233c2f622';
-- Update Kyle's full name and title
UPDATE public.founders 
SET 
  name = 'Kyle Pernell',
  title = 'Chief Product Officer',
  updated_at = NOW()
WHERE name = 'Kyle';

-- Update Harry's title to Chief Product Officer
UPDATE public.founders 
SET 
  title = 'Chief Product Officer',
  updated_at = NOW()
WHERE name = 'Harry Castaner';
-- Remove duplicate founder profiles for Lori Falk and Dean Grey
-- These already exist in the profiles table

DELETE FROM public.founders 
WHERE id IN (
  '2e0d82ee-0ece-4929-8646-7329efde1ad3',  -- Lori Daniel Falk
  '8a65430b-6482-456f-b965-fb0c49c78954'   -- Dean Grey
);
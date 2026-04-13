-- Remove duplicate Ken Pringle profile, keeping only kpringle@wi.rr.com
DELETE FROM profiles 
WHERE id = 'f4583a51-c50c-4d98-9439-40bd5da2796c' 
AND email = 'themindscapesmedia@gmail.com' 
AND full_name ILIKE '%ken%pringle%';
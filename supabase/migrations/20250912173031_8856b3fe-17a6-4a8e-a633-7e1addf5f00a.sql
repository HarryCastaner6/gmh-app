-- Update Lori Daniel Falk's image to use the newly uploaded photo
UPDATE founders 
SET image_url = '/lovable-uploads/lori-daniel-falk.jpg',
    updated_at = now()
WHERE name = 'Lori Daniel Falk' AND id = '2e0d82ee-0ece-4929-8646-7329efde1ad3';
-- Update Lori Daniel Falk's image to use an available image file
UPDATE founders 
SET image_url = '/lovable-uploads/d8539ee7-a6d2-4530-9620-6fe79770413e.png',
    updated_at = now()
WHERE name = 'Lori Daniel Falk' AND id = '2e0d82ee-0ece-4929-8646-7329efde1ad3';

-- Add image to Founding Members Circle
UPDATE circles
SET image_url = '/lovable-uploads/golden-circle-overview.png',
    updated_at = now()
WHERE name = 'Founding Members Circle';

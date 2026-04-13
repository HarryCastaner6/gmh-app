-- Set preview images for active sample circles so hero cards show images
UPDATE sample_circles
SET preview_image_url = '/lovable-uploads/growth-innovation-header.png'
WHERE name = 'Product Management Mastery';

UPDATE sample_circles
SET preview_image_url = '/lovable-uploads/community-showcase-header.png'
WHERE name = 'Software Engineering Excellence';

UPDATE sample_circles
SET preview_image_url = '/lovable-uploads/golden-circle-overview.png'
WHERE name = 'Entrepreneurship & Startups';

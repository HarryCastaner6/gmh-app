-- Add Instagram and Facebook URL fields to founders table
ALTER TABLE public.founders 
ADD COLUMN IF NOT EXISTS instagram_url text,
ADD COLUMN IF NOT EXISTS facebook_url text;

-- Update Abel Prieto's social media links
UPDATE public.founders 
SET 
  instagram_url = 'https://www.instagram.com/reachabel/',
  facebook_url = 'https://www.facebook.com/abel.prieto.731/',
  updated_at = NOW()
WHERE name = 'Abel Prieto';
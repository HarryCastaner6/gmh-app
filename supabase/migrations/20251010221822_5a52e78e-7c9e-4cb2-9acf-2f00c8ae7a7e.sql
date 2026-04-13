-- Add conversion_value_cents column to affiliate_clicks_backup table
ALTER TABLE affiliate_clicks_backup 
ADD COLUMN IF NOT EXISTS conversion_value_cents INTEGER DEFAULT 0;
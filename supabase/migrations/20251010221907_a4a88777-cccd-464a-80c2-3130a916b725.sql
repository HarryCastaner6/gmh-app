-- Ensure converted_at column exists in affiliate_clicks_backup table
ALTER TABLE affiliate_clicks_backup 
ADD COLUMN IF NOT EXISTS converted_at TIMESTAMP WITH TIME ZONE;
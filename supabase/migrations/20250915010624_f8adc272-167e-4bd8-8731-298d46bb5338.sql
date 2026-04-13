-- Update existing event RSVPs to use the standardized event ID format
UPDATE event_rsvps 
SET event_id = 'alpha-launch-2025-09-16' 
WHERE event_id = 'alpha-launch-sept16';

-- Verify the update
-- This should now show all RSVPs under the standardized event ID
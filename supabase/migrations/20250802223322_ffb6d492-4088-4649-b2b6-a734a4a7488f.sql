-- Check for any existing security definer views and fix them
-- First, let's see what views we have
SELECT schemaname, viewname, definition 
FROM pg_views 
WHERE schemaname = 'public';
-- Fix function search path mutable warnings by setting proper search paths
-- This prevents search path injection attacks on SECURITY DEFINER functions

-- Update all existing SECURITY DEFINER functions to have explicit search paths
ALTER FUNCTION public.confirm_user_email(text) SET search_path = 'public';
ALTER FUNCTION public.handle_new_user() SET search_path = 'public';
ALTER FUNCTION public.auto_approve_admin_content() SET search_path = 'public';
ALTER FUNCTION public.update_updated_at_column() SET search_path = 'public';
ALTER FUNCTION public.is_admin(uuid) SET search_path = 'public';
ALTER FUNCTION public.handle_mutual_swipe() SET search_path = 'public';
ALTER FUNCTION public.get_current_membership_pricing() SET search_path = 'public';
ALTER FUNCTION public.calculate_membership_commission(uuid, uuid) SET search_path = 'public';
ALTER FUNCTION public.update_membership_stats() SET search_path = 'public';
ALTER FUNCTION public.log_admin_action() SET search_path = 'public';
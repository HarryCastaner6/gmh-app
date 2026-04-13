
-- Create linked_accounts table
CREATE TABLE public.linked_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  linked_group_id UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.linked_accounts ENABLE ROW LEVEL SECURITY;

-- Users can see all accounts in their linked group
CREATE POLICY "Users can view their linked accounts"
ON public.linked_accounts
FOR SELECT
TO authenticated
USING (
  linked_group_id IN (
    SELECT la.linked_group_id FROM public.linked_accounts la WHERE la.user_id = auth.uid()
  )
);

-- Only admins can manage linked accounts
CREATE POLICY "Admins can insert linked accounts"
ON public.linked_accounts
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can update linked accounts"
ON public.linked_accounts
FOR UPDATE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Admins can delete linked accounts"
ON public.linked_accounts
FOR DELETE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Index for fast lookups
CREATE INDEX idx_linked_accounts_group ON public.linked_accounts(linked_group_id);
CREATE INDEX idx_linked_accounts_user ON public.linked_accounts(user_id);

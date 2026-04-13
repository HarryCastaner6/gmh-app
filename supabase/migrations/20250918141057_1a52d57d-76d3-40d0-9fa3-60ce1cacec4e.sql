-- Create alpha feedback submissions table
CREATE TABLE public.alpha_feedback_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  feedback_type TEXT NOT NULL CHECK (feedback_type IN ('bug', 'feature', 'improvement', 'general')),
  subject TEXT,
  message TEXT NOT NULL,
  email TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.alpha_feedback_submissions ENABLE ROW LEVEL SECURITY;

-- Create policies for feedback submissions
CREATE POLICY "Anyone can insert feedback submissions" 
ON public.alpha_feedback_submissions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all feedback submissions" 
ON public.alpha_feedback_submissions 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.id = auth.uid() 
  AND profiles.is_admin = true
));

CREATE POLICY "Admins can update feedback submissions" 
ON public.alpha_feedback_submissions 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.id = auth.uid() 
  AND profiles.is_admin = true
));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_alpha_feedback_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_alpha_feedback_submissions_updated_at
  BEFORE UPDATE ON public.alpha_feedback_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_alpha_feedback_updated_at_column();
-- Create Lumina AI Knowledge Base table
CREATE TABLE public.lumina_knowledge_base (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'text' CHECK (content_type IN ('document', 'video', 'link', 'text', 'faq')),
  file_path TEXT,
  url TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  user_id UUID REFERENCES auth.users(id)
);

-- Enable Row Level Security
ALTER TABLE public.lumina_knowledge_base ENABLE ROW LEVEL SECURITY;

-- Create policies for knowledge base management
CREATE POLICY "Admins can manage all knowledge base items" 
ON public.lumina_knowledge_base 
FOR ALL 
USING (is_admin());

CREATE POLICY "Authenticated users can view active knowledge items" 
ON public.lumina_knowledge_base 
FOR SELECT 
USING (status = 'active' AND auth.uid() IS NOT NULL);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_lumina_knowledge_base_updated_at
BEFORE UPDATE ON public.lumina_knowledge_base
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_lumina_knowledge_content_type ON public.lumina_knowledge_base(content_type);
CREATE INDEX idx_lumina_knowledge_status ON public.lumina_knowledge_base(status);
CREATE INDEX idx_lumina_knowledge_tags ON public.lumina_knowledge_base USING GIN(tags);
CREATE INDEX idx_lumina_knowledge_created_at ON public.lumina_knowledge_base(created_at DESC);
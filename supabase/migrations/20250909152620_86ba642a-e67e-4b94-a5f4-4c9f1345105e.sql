-- Create founders table for storing detailed founder information
CREATE TABLE public.founders (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  title text NOT NULL,
  expertise text,
  background text,
  full_bio text,
  image_url text,
  quote text,
  achievements text[],
  skills text[],
  linkedin_url text,
  twitter_url text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.founders ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view active founders" 
ON public.founders 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage founders" 
ON public.founders 
FOR ALL 
USING (is_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_founders_updated_at
  BEFORE UPDATE ON public.founders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert Sophia T. Erik as a founder
INSERT INTO public.founders (
  name,
  title,
  expertise,
  background,
  full_bio,
  image_url,
  quote,
  achievements,
  skills,
  display_order
) VALUES (
  'Sophia T. Erik',
  'Chief Evolution Officer & CEO',
  'Visionary Leadership & Ethical Technology',
  'Sophia T. Erik is the visionary founder and driving force behind Find Your Mentor, leading the company as Chief Evolution Officer and CEO.',
  'Sophia T. Erik is the visionary founder and driving force behind Find Your Mentor, leading the company as Chief Evolution Officer and CEO. With a background spanning branding, psychology, and entrepreneurship, she has dedicated her career to building ethical technologies that unlock human potential and empower communities worldwide. Passionate about creating platforms that harmonize wisdom with innovation, Sophia designed FYM as a global ecosystem for knowledge exchange—where individuals can connect with Mentors, discover their purpose, and thrive. Her leadership is defined by a commitment to ethical development, conscious design, and a belief that mentorship is the catalyst for personal and collective transformation. As an entrepreneur, strategist, and speaker, Sophia embodies the balance of vision and execution. She guides her team with clarity and conviction, ensuring FYM remains a beacon of empowerment, innovation, and integrity. Her mission is simple yet profound: to evolve how the world learns, connects, and grows, one mentorship at a time.',
  '/lovable-uploads/8e2f2540-f04e-4741-ab84-eb522ab09e14.png',
  'To evolve how the world learns, connects, and grows, one mentorship at a time. Mentorship is the catalyst for personal and collective transformation.',
  ARRAY['Ethical Technology Pioneer', 'Community Empowerment Leader', 'Conscious Design Advocate', 'Global Mentorship Visionary', 'Psychology Expert', 'Serial Entrepreneur'],
  ARRAY['Visionary Leadership', 'Ethical Technology', 'Community Empowerment', 'Conscious Design', 'Psychology', 'Entrepreneurship', 'Strategic Planning', 'Global Vision'],
  1
);

-- Insert Harry Castaner as co-founder
INSERT INTO public.founders (
  name,
  title,
  expertise,
  background,
  full_bio,
  quote,
  achievements,
  skills,
  display_order
) VALUES (
  'Harry Castaner',
  'Co-Founder',
  'Leadership Development & Strategic Vision',
  'Entrepreneur and visionary leader with expertise in scaling businesses and building communities',
  'Entrepreneur and visionary leader with expertise in scaling businesses and building communities. Harry brings years of experience in leadership development and strategic vision to Find Your Mentor.',
  'Mentorship has the power to unlock human potential on a global scale. Our mission is to make this transformation accessible to everyone.',
  ARRAY['Community Builder', 'Strategic Leader', 'Global Connector', 'Business Scaling Expert'],
  ARRAY['Leadership Development', 'Strategic Vision', 'Community Building', 'Business Growth'],
  2
);
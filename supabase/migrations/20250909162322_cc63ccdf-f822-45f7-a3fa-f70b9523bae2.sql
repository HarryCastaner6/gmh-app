-- Insert sample academy courses
INSERT INTO public.academy_courses (title, description, content, course_type, difficulty_level, duration_minutes, order_index, is_published, learning_objectives, prerequisites) VALUES
-- Finder Courses
('Introduction to Personal Development', 'Learn the fundamentals of setting and achieving personal goals, building self-awareness, and developing a growth mindset.', 
'This comprehensive course covers the essentials of personal development, including goal setting, time management, self-reflection techniques, and building resilience. You''ll discover practical strategies to identify your strengths, overcome limiting beliefs, and create a roadmap for continuous growth.', 
'finder', 'beginner', 90, 1, true, 
ARRAY['Understand the principles of personal development', 'Learn effective goal-setting techniques', 'Develop self-awareness and emotional intelligence', 'Create a personal development plan'], 
ARRAY['Open mind and willingness to learn', 'Basic reflection skills']),

('Effective Communication Skills', 'Master the art of clear, confident communication in both personal and professional settings.', 
'Communication is at the heart of all successful relationships and career advancement. This course teaches you how to express yourself clearly, listen actively, handle difficult conversations, and build rapport with others. You''ll learn verbal and non-verbal communication techniques, conflict resolution skills, and how to adapt your communication style to different audiences.', 
'finder', 'intermediate', 75, 2, true, 
ARRAY['Develop active listening skills', 'Learn assertive communication techniques', 'Master conflict resolution strategies', 'Understand non-verbal communication'], 
ARRAY['Completion of Introduction to Personal Development', 'Basic interpersonal experience']),

('Building Confidence and Overcoming Imposter Syndrome', 'Develop unshakeable self-confidence and overcome self-doubt in your personal and professional life.', 
'Many high achievers struggle with imposter syndrome and self-doubt despite their success. This course provides practical tools and techniques to build genuine self-confidence, recognize and challenge negative self-talk, and develop a healthy relationship with success and failure. You''ll learn evidence-based strategies from cognitive behavioral therapy and positive psychology.', 
'finder', 'intermediate', 60, 3, true, 
ARRAY['Identify and challenge limiting beliefs', 'Build authentic self-confidence', 'Develop resilience to criticism and setbacks', 'Create positive self-talk patterns'], 
ARRAY['Basic self-reflection skills', 'Willingness to challenge personal beliefs']),

('Career Planning and Professional Development', 'Create a strategic career plan and develop the skills needed for professional success.', 
'Take control of your career trajectory with this comprehensive guide to professional development. Learn how to assess your skills and interests, research career opportunities, build a professional network, and create a strategic career plan. The course covers resume writing, interview skills, personal branding, and continuous learning strategies.', 
'finder', 'beginner', 120, 4, true, 
ARRAY['Conduct effective career assessment', 'Create a strategic career plan', 'Develop networking skills', 'Build a professional brand'], 
ARRAY['Basic understanding of your interests', 'Access to internet for research']),

-- Mentor Courses
('Foundations of Effective Mentoring', 'Learn the core principles and best practices of successful mentoring relationships.', 
'Mentoring is both an art and a science. This foundational course teaches you the essential skills needed to be an effective mentor, including how to establish trust, set clear expectations, provide constructive feedback, and support your mentee''s growth. You''ll learn different mentoring models, communication techniques, and how to navigate common challenges in mentoring relationships.', 
'mentor', 'beginner', 90, 1, true, 
ARRAY['Understand different mentoring models and approaches', 'Learn to establish effective mentoring relationships', 'Develop active listening and questioning skills', 'Master the art of giving constructive feedback'], 
ARRAY['Experience in your field of expertise', 'Desire to help others grow', 'Basic communication skills']),

('Advanced Coaching and Feedback Techniques', 'Master sophisticated coaching methods and feedback delivery to maximize mentee development.', 
'Take your mentoring skills to the next level with advanced coaching techniques. This course covers solution-focused coaching, cognitive coaching models, powerful questioning techniques, and how to deliver feedback that inspires growth rather than defensiveness. You''ll learn how to help mentees discover their own solutions and build their problem-solving capabilities.', 
'mentor', 'advanced', 75, 2, true, 
ARRAY['Master advanced questioning techniques', 'Learn solution-focused coaching methods', 'Develop skills in constructive confrontation', 'Understand psychological safety in coaching'], 
ARRAY['Completion of Foundations of Effective Mentoring', 'Some mentoring experience', 'Basic understanding of psychology']),

('Creating Inclusive Mentoring Environments', 'Build inclusive mentoring relationships that celebrate diversity and promote belonging.', 
'In today''s diverse workplace, mentors need to be skilled in creating inclusive environments where all mentees can thrive. This course addresses cultural competency, unconscious bias, and how to mentor across differences in gender, race, generation, and background. You''ll learn strategies to create psychological safety and promote inclusive leadership.', 
'mentor', 'intermediate', 60, 3, true, 
ARRAY['Understand the impact of unconscious bias in mentoring', 'Develop cultural competency skills', 'Learn to create psychologically safe environments', 'Build inclusive leadership capabilities'], 
ARRAY['Basic mentoring experience', 'Open mindset towards diversity and inclusion', 'Willingness to examine personal biases']),

('Scaling Your Mentoring Impact', 'Learn how to mentor multiple people effectively and create lasting organizational change.', 
'As an experienced mentor, you may want to expand your impact by mentoring multiple people or creating mentoring programs. This course teaches you how to scale your mentoring efforts, create group mentoring programs, build mentoring communities, and measure the impact of your mentoring initiatives. Perfect for senior professionals and organizational leaders.', 
'mentor', 'advanced', 90, 4, true, 
ARRAY['Design effective group mentoring programs', 'Learn to mentor multiple people simultaneously', 'Create systems for tracking mentoring impact', 'Build sustainable mentoring communities'], 
ARRAY['Extensive mentoring experience', 'Leadership or management experience', 'Understanding of organizational dynamics']);
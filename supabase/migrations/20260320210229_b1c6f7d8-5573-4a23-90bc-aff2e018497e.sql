INSERT INTO public.profiles (id, full_name, email, is_founding_member, account_type, is_mentor)
VALUES ('f4583a51-c50c-4d98-9439-40bd5da2796c', 'Ken Pringle', 'themindscapesmedia@gmail.com', true, 'finder', false)
ON CONFLICT (id) DO UPDATE SET is_founding_member = true, full_name = 'Ken Pringle';
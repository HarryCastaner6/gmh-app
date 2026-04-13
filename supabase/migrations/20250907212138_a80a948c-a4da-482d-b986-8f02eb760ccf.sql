-- Add foreign key relationship from pending_links to profiles
ALTER TABLE pending_links 
ADD CONSTRAINT fk_pending_links_user_id 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add foreign key relationship from pending_images to profiles  
ALTER TABLE pending_images 
ADD CONSTRAINT fk_pending_images_user_id 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
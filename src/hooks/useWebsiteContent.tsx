import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface WebsiteContent {
  intention_statement: string;
  about_me: string;
  who_i_work_with: string;
  what_to_expect: string;
  framework_title: string;
  framework_description: string;
  framework_pillars: Array<{ title: string; description: string; image: string }>;
  services: Array<{ title: string; description: string }>;
  testimonials: Array<{ name: string; role: string; photo: string; text: string; rating: number }>;
  banner_image: string;
  intro_video_url: string;
  intro_video_thumbnail: string;
  linkedin_url: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  expertise_areas: string[];
}

const DEFAULT_CONTENT: WebsiteContent = {
  intention_statement: '',
  about_me: '',
  who_i_work_with: '',
  what_to_expect: '',
  framework_title: 'My Signature Framework',
  framework_description: '',
  framework_pillars: [
    { title: 'Pillar 1', description: 'Describe your first pillar', image: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=400&q=80' },
    { title: 'Pillar 2', description: 'Describe your second pillar', image: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=400&q=80' },
    { title: 'Pillar 3', description: 'Describe your third pillar', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80' },
  ],
  services: [
    { title: 'One to One Mentorship', description: 'Personalized sessions for focused growth.' },
    { title: 'Group Programs', description: 'Structured learning in a supportive community.' },
    { title: 'Workshops', description: 'Interactive sessions for teams and organizations.' },
  ],
  testimonials: [],
  banner_image: '',
  intro_video_url: '',
  intro_video_thumbnail: '',
  linkedin_url: '',
  instagram_url: '',
  facebook_url: '',
  youtube_url: '',
  expertise_areas: [],
};

export function useWebsiteContent(mentorId: string | undefined) {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [hasCustomContent, setHasCustomContent] = useState(false);

  const fetchContent = useCallback(async () => {
    if (!mentorId) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('mentor_website_content')
        .select('*')
        .eq('mentor_id', mentorId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching website content:', error);
        setLoading(false);
        return;
      }

      if (data) {
        setHasCustomContent(true);
        setContent({
          intention_statement: data.intention_statement || DEFAULT_CONTENT.intention_statement,
          about_me: data.about_me || DEFAULT_CONTENT.about_me,
          who_i_work_with: data.who_i_work_with || DEFAULT_CONTENT.who_i_work_with,
          what_to_expect: data.what_to_expect || DEFAULT_CONTENT.what_to_expect,
          framework_title: data.framework_title || DEFAULT_CONTENT.framework_title,
          framework_description: data.framework_description || DEFAULT_CONTENT.framework_description,
          framework_pillars: (data.framework_pillars as any) || DEFAULT_CONTENT.framework_pillars,
          services: (data.services as any) || DEFAULT_CONTENT.services,
          testimonials: (data.testimonials as any) || DEFAULT_CONTENT.testimonials,
          banner_image: data.banner_image || DEFAULT_CONTENT.banner_image,
          intro_video_url: data.intro_video_url || DEFAULT_CONTENT.intro_video_url,
          intro_video_thumbnail: data.intro_video_thumbnail || DEFAULT_CONTENT.intro_video_thumbnail,
          linkedin_url: data.linkedin_url || DEFAULT_CONTENT.linkedin_url,
          instagram_url: data.instagram_url || DEFAULT_CONTENT.instagram_url,
          facebook_url: data.facebook_url || DEFAULT_CONTENT.facebook_url,
          youtube_url: data.youtube_url || DEFAULT_CONTENT.youtube_url,
          expertise_areas: data.expertise_areas || DEFAULT_CONTENT.expertise_areas,
        });
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }, [mentorId]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const saveContent = async (updatedContent: WebsiteContent) => {
    if (!mentorId) return false;

    try {
      const payload = {
        mentor_id: mentorId,
        intention_statement: updatedContent.intention_statement,
        about_me: updatedContent.about_me,
        who_i_work_with: updatedContent.who_i_work_with,
        what_to_expect: updatedContent.what_to_expect,
        framework_title: updatedContent.framework_title,
        framework_description: updatedContent.framework_description,
        framework_pillars: updatedContent.framework_pillars as any,
        services: updatedContent.services as any,
        testimonials: updatedContent.testimonials as any,
        banner_image: updatedContent.banner_image,
        intro_video_url: updatedContent.intro_video_url,
        intro_video_thumbnail: updatedContent.intro_video_thumbnail,
        linkedin_url: updatedContent.linkedin_url,
        instagram_url: updatedContent.instagram_url,
        facebook_url: updatedContent.facebook_url,
        youtube_url: updatedContent.youtube_url,
        expertise_areas: updatedContent.expertise_areas,
        updated_at: new Date().toISOString(),
      };

      if (hasCustomContent) {
        const { error } = await supabase
          .from('mentor_website_content')
          .update(payload)
          .eq('mentor_id', mentorId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('mentor_website_content')
          .insert(payload);
        if (error) throw error;
        setHasCustomContent(true);
      }

      setContent(updatedContent);
      toast.success('Website content saved!');
      return true;
    } catch (err) {
      console.error('Error saving website content:', err);
      toast.error('Failed to save changes');
      return false;
    }
  };

  /**
   * Initialize website content from profile/verification data when first purchased.
   */
  const initializeFromProfile = async (profileData: any, verificationData: any) => {
    if (!mentorId || hasCustomContent) return;

    const v = verificationData || {};
    const initial: WebsiteContent = {
      intention_statement: v.intention_statement || v.mentorship_approach || `I help people achieve their goals through mentorship.`,
      about_me: profileData?.bio || v.mentorship_approach || '',
      who_i_work_with: v.who_i_work_with || '',
      what_to_expect: v.what_to_expect || '',
      framework_title: v.framework_title || 'My Signature Framework',
      framework_description: v.framework_description || '',
      framework_pillars: v.framework_pillars || DEFAULT_CONTENT.framework_pillars,
      services: v.services || DEFAULT_CONTENT.services,
      testimonials: v.testimonials || [],
      banner_image: v.banner_image || '',
      intro_video_url: v.intro_video_url || '',
      intro_video_thumbnail: v.intro_video_thumbnail || '',
      linkedin_url: v.linkedin_url || '',
      instagram_url: v.instagram_url || '',
      facebook_url: v.facebook_url || '',
      youtube_url: v.youtube_url || '',
      expertise_areas: v.expertise_areas || [],
    };

    setContent(initial);
    await saveContent(initial);
  };

  return { content, setContent, loading, saveContent, hasCustomContent, initializeFromProfile };
}

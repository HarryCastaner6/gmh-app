import { useEffect } from "react";

interface MentorMetaData {
  full_name: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  verification_data?: {
    job_title?: string;
    expertise_areas?: string[];
  } | null;
  is_founding_member?: boolean;
}

export function useMentorMetaTags(profile: MentorMetaData | null) {
  useEffect(() => {
    if (!profile) return;

    const name = profile.full_name || "Mentor";
    const jobTitle = profile.verification_data?.job_title;
    const title = `${name}${jobTitle ? ` - ${jobTitle}` : ""} | Get Myself Help`;
    const description = (profile.bio?.substring(0, 160) || `Connect with ${name} on Get Myself Help`);
    const image = profile.avatar_url || "/lovable-uploads/0639ef58-5f95-4c2c-82ae-c62f2f688bf0.png";

    const originalTitle = document.title;
    document.title = title;

    const updateMeta = (property: string, content: string, isName = false) => {
      const attr = isName ? "name" : "property";
      let element = document.querySelector(`meta[${attr}="${property}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, property);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    // Open Graph
    updateMeta("og:title", title);
    updateMeta("og:description", description);
    updateMeta("og:image", image);
    updateMeta("og:type", "profile");
    updateMeta("og:url", window.location.href);

    // Twitter Card
    updateMeta("twitter:card", "summary_large_image", true);
    updateMeta("twitter:title", title, true);
    updateMeta("twitter:description", description, true);
    updateMeta("twitter:image", image, true);

    // Description
    updateMeta("description", description, true);

    return () => {
      document.title = originalTitle;
    };
  }, [profile]);
}

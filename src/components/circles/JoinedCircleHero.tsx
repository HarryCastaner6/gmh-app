 import { useEffect, useState } from "react";
 import { Button } from "@/components/ui/button";
 import { Share2, Mail } from "lucide-react";
 import { supabase } from "@/integrations/supabase/client";
 import mentorCoverDefault from "@/assets/hero-background.jpg";
 
 
 interface JoinedCircleHeroProps {
   circle: {
     id: string;
     name: string;
     image_url?: string | null;
     cover_image_url?: string | null;
     guide_id?: string | null;
     current_members?: number;
     price_cents: number;
     tags?: string[] | null;
     created_at?: string;
   };
   activeTab: string;
   onTabChange: (tab: string) => void;
   onContactMentor?: () => void;
   onShare?: () => void;
 }
 
 export function JoinedCircleHero({ 
   circle, 
   activeTab, 
   onTabChange, 
   onContactMentor,
   onShare 
 }: JoinedCircleHeroProps) {
  const [guideAvatar, setGuideAvatar] = useState<string | null>(null);
  const [guideAvatarLoading, setGuideAvatarLoading] = useState(!circle.image_url && !!circle.guide_id);
  const [coverLoaded, setCoverLoaded] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(false);

    useEffect(() => {
      if (circle.guide_id && !circle.image_url) {
        setGuideAvatarLoading(true);
        supabase
          .from('profiles')
          .select('mentor_avatar_url, avatar_url')
          .eq('id', circle.guide_id)
          .single()
          .then(({ data }) => {
            if (data) {
              setGuideAvatar(data.mentor_avatar_url || data.avatar_url || null);
            }
            setGuideAvatarLoading(false);
          });
      }
    }, [circle.guide_id, circle.image_url]);

    const coverImage = circle.cover_image_url || mentorCoverDefault;
    const avatarImage = circle.image_url || guideAvatar || logoCircle;
   const memberCount = circle.current_members || 0;
   const formattedMembers = memberCount >= 1000 
     ? `${(memberCount / 1000).toFixed(1)}K` 
     : memberCount.toString();
   const priceDisplay = circle.price_cents === 0 
     ? "Free" 
     : `$${(circle.price_cents / 100).toFixed(0)}/Month`;
   const tags = circle.tags?.slice(0, 2) || ["Community"];
   
   const createdYear = circle.created_at 
     ? new Date(circle.created_at).getFullYear() 
     : 2024;
 
   const tabs = [
     { id: "conversations", label: "Conversation" },
     { id: "ask", label: "Ask Mentor" },
     { id: "learn", label: "Library" },
     { id: "meet", label: "Events" },
     { id: "about", label: "About" },
     { id: "members", label: "Members" },
     { id: "brain", label: "⚙ Circle Brain" },
   ];
 
   return (
     <div className="relative">
        {/* Cover Image — constrained to 1200×500 visible area */}
       <div className="relative w-full overflow-hidden bg-black">
          <div className="mx-auto max-w-[1200px] h-[300px] md:h-[420px] lg:h-[500px] relative">
           {!coverLoaded && (
             <div className="absolute inset-0 bg-muted animate-pulse" />
           )}
           <img
             src={coverImage}
             alt="Circle cover"
             className={`w-full h-full object-cover object-top transition-opacity duration-300 ${coverLoaded ? 'opacity-100' : 'opacity-0'}`}
             onLoad={() => setCoverLoaded(true)}
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
         </div>
  
        {/* Content section with avatar overlap */}
        <div className="relative bg-card border-b border-border">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="flex flex-col md:flex-row gap-4 md:gap-8 pb-4">
              {/* Avatar - no blue ring, clean circle */}
              <div className="relative -mt-20 md:-mt-24 flex-shrink-0 self-start">
                <div className="w-[160px] h-[160px] md:w-[180px] md:h-[180px] rounded-full overflow-hidden border-4 border-card shadow-xl bg-card">
                  {guideAvatarLoading ? (
                    <div className="w-full h-full bg-muted animate-pulse" />
                  ) : (
                    <>
                      {!avatarLoaded && (
                        <div className="absolute inset-0 bg-muted animate-pulse rounded-full" />
                      )}
                      <img
                        src={avatarImage}
                        alt={circle.name}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${avatarLoaded ? 'opacity-100' : 'opacity-0'}`}
                        onLoad={() => setAvatarLoaded(true)}
                      />
                    </>
                  )}
                </div>
               <p className="text-center mt-2 text-xs text-muted-foreground">
                 Circle since {createdYear}
               </p>
             </div>
 
             {/* Circle Info */}
             <div className="flex-1 pt-2 md:pt-4">
               <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-gmh-slate leading-tight mb-3" style={{ fontFamily: "'Nunito Sans', sans-serif" }}>
                 {circle.name}
               </h1>
 
               <div className="flex flex-wrap gap-2 mb-4">
                 <span className="px-4 py-1.5 bg-muted rounded text-sm font-medium text-foreground">
                   Public
                 </span>
                 <span className="px-4 py-1.5 bg-muted rounded text-sm text-muted-foreground">
                   {formattedMembers} Members
                 </span>
                  <span className="px-4 py-1.5 bg-muted rounded text-sm font-medium text-gmh-amber">
                    {priceDisplay}
                  </span>
                </div>
 
               <div className="flex flex-wrap items-center gap-3">
                 <Button 
                   onClick={onShare}
                   className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate font-semibold px-6"
                 >
                   <Share2 className="w-4 h-4 mr-2" />
                   Share Circle
                 </Button>
                 <Button 
                   variant="outline" 
                   onClick={onContactMentor}
                   className="border-border hover:bg-muted px-6"
                 >
                   <Mail className="w-4 h-4 mr-2" />
                   Contact Mentor
                 </Button>
               </div>
             </div>
           </div>
 
           {/* Tab Navigation */}
           <nav className="flex items-center gap-6 overflow-x-auto pb-0 -mb-px">
             {tabs.map((tab) => (
               <button
                 key={tab.id}
                 onClick={() => onTabChange(tab.id)}
                  className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-destructive text-destructive"
                      : "border-transparent text-foreground hover:text-destructive/70"
                  }`}
               >
                 {tab.label}
               </button>
             ))}
           </nav>
         </div>
       </div>
     </div>
   );
 }

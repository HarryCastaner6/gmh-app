 import { useEffect, useState } from "react";
 import { useNavigate } from "react-router-dom";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 import { FooterSection } from "@/components/sections/FooterSection";
 import { JoinCircleHero, RelatedCirclesSection } from "./preview";
 
 interface CirclePublicPreviewProps {
   circle: {
     id: string;
     name: string;
     description: string | null;
     topic: string;
     current_members: number | null;
     max_members: number | null;
     price_cents: number;
     image_url: string | null;
     cover_image_url?: string | null;
     guide_id: string | null;
     welcome_message?: string | null;
     billing_period?: string | null;
     visibility?: string;
     tags?: string[];
     created_at?: string;
   };
   onJoin?: () => void;
 }
 
 interface RelatedCircle {
   id: string;
   name: string;
   description: string | null;
   image_url: string | null;
   price_cents: number;
   current_members: number;
 }
 
 export function CirclePublicPreview({ circle, onJoin }: CirclePublicPreviewProps) {
   const navigate = useNavigate();
   const [relatedCircles, setRelatedCircles] = useState<RelatedCircle[]>([]);
 
   useEffect(() => {
     fetchRelatedCircles();
   }, [circle.id]);
 
   const fetchRelatedCircles = async () => {
     const { data } = await supabase
       .from("circles")
       .select("id, name, description, image_url, price_cents, current_members")
       .eq("is_active", true)
       .eq("visibility", "public")
       .neq("id", circle.id)
       .limit(4);
 
     if (data) {
       setRelatedCircles(data);
     }
   };
 
   const handleContactMentor = () => {
     if (circle.guide_id) {
       navigate(`/mentor/${circle.guide_id}`);
     } else {
       toast.info("Mentor contact coming soon");
     }
   };
 
   return (
     <div className="min-h-screen bg-background">
       {/* Hero Section with Cover, Circle Image, Info, Tabs */}
       <JoinCircleHero
         name={circle.name}
         description={circle.description || circle.welcome_message}
         coverImageUrl={circle.cover_image_url}
         circleImageUrl={circle.image_url}
         priceCents={circle.price_cents}
         currentMembers={circle.current_members}
         visibility={circle.visibility}
         tags={circle.tags}
         createdAt={circle.created_at}
         onJoin={onJoin || (() => {})}
         onContactMentor={handleContactMentor}
       />
 
       {/* Other Suggested Circles */}
       <RelatedCirclesSection circles={relatedCircles} />
 
       {/* Footer */}
       <FooterSection />
     </div>
   );
 }

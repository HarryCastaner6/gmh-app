 import { useNavigate } from "react-router-dom";
 import { Users, Flame, Activity } from "lucide-react";
 
 // Import circle images as fallbacks
 import aiTechCircle from "@/assets/circles/ai-tech-circle.jpg";
 import writingCircle from "@/assets/circles/writing-circle.jpg";
 import leadershipCircle from "@/assets/circles/leadership-circle.jpg";
 import foundingCircle from "@/assets/circles/founding-circle.jpg";
 
 interface CircleCardProps {
   id: string;
   name: string;
   description: string | null;
   image_url: string | null;
   price_cents: number;
   current_members: number;
   is_on_fire?: boolean;
   imageIndex?: number;
 }
 
 const DEFAULT_IMAGES = [foundingCircle, aiTechCircle, writingCircle, leadershipCircle];
 
 export const CircleCard = ({
   id,
   name,
   description,
   image_url,
   price_cents,
   current_members,
   is_on_fire = true,
   imageIndex = 0,
 }: CircleCardProps) => {
   const navigate = useNavigate();
   const isFree = price_cents === 0;
   const activeThisWeek = Math.floor(Math.random() * 15) + 3;
 
   const displayImage = image_url || DEFAULT_IMAGES[imageIndex % DEFAULT_IMAGES.length];
 
   return (
     <div
       onClick={() => navigate(`/circles/${id}`)}
       className="flex-shrink-0 w-[220px] cursor-pointer group text-center"
     >
        {/* Image Container */}
        <div className="relative mx-auto mb-4">
          <div className="w-[200px] h-[200px] mx-auto rounded-full overflow-hidden shadow-lg">
            <div className="w-full h-full rounded-full overflow-hidden bg-white">
              <img
                src={displayImage}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
 
         {/* On Fire Badge - bottom left of circle */}
         {is_on_fire && (
          <div className="absolute bottom-4 left-2 flex items-center gap-1 px-2 py-1 bg-gmh-slate text-primary-foreground text-[10px] font-medium rounded-full shadow-md">
             <Flame className="w-3 h-3 text-orange-400" />
             On fire
           </div>
         )}
 
         {/* Price Badge - bottom right of circle */}
         <div className="absolute bottom-4 right-2">
           <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full shadow-md ${
             isFree 
              ? "bg-emerald-500 text-primary-foreground" 
               : "bg-gmh-amber text-gmh-slate"
           }`}>
             {isFree ? "Free" : `$${(price_cents / 100).toFixed(0)}`}
           </span>
         </div>
       </div>
 
       {/* Circle Name */}
       <h3 className="text-gmh-slate font-bold text-base mb-1.5 px-2 line-clamp-2 leading-tight">
         {name}
       </h3>
 
       {/* Description */}
       <p className="text-muted-foreground text-xs mb-3 px-3 line-clamp-3 leading-relaxed">
         {description || "Exclusive group for finders and mentors to discuss propositions. Join for more info on Get Myself Help today, everybody."}
       </p>
 
       {/* Divider */}
       <div className="w-2/3 h-px bg-border mx-auto mb-2.5" />
 
       {/* Stats Row */}
       <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
         <span className="flex items-center gap-1">
           <Users className="w-3.5 h-3.5" />
           {current_members || 15} members
         </span>
         <span className="flex items-center gap-1">
           <Activity className="w-3.5 h-3.5" />
           {activeThisWeek} active this week
         </span>
       </div>
     </div>
   );
 };
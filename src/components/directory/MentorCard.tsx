 import { useNavigate } from "react-router-dom";
 import { MoreHorizontal } from "lucide-react";
 import { ProfileAvatar } from "@/components/ui/profile-avatar";
 
 interface MentorCardProps {
   id: string;
   full_name: string;
   avatar_url?: string | null;
   job_title?: string;
   expertise_areas?: string[];
   availability_status?: string;
   onShare?: (id: string, name: string) => void;
 }
 
 
 export const MentorCard = ({
   id,
   full_name,
   avatar_url,
   job_title = "Mentor",
   expertise_areas = [],
   availability_status = "available",
   onShare,
 }: MentorCardProps) => {
   const navigate = useNavigate();
    
     // Display tags
     const displayTags = expertise_areas.length > 0 
       ? expertise_areas.slice(0, 5)
       : ["Community Empowerment", "Global Leadership", "Business Development"];
     
     const remainingTags = Math.max(0, expertise_areas.length - 5);
  
     return (
       <div
         onClick={() => navigate(`/mentor/${id}`)}
         className="flex-shrink-0 w-[220px] cursor-pointer group"
       >
        {/* Card with blue gradient */}
        <div className="relative bg-gradient-to-b from-[hsl(216,55%,50%)] via-[hsl(216,60%,40%)] to-[hsl(216,65%,30%)] rounded-2xl p-4 h-full shadow-lg overflow-hidden">
          {/* White highlight glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[70%] h-[40%] bg-white/15 rounded-full blur-2xl pointer-events-none" />
         {/* Header Row */}
         <div className="flex items-start justify-end mb-3">

           {/* More Button */}
           <button
             onClick={(e) => {
               e.stopPropagation();
               onShare?.(id, full_name);
             }}
             className="text-white/60 hover:text-white transition-colors"
           >
             <MoreHorizontal className="w-5 h-5" />
           </button>
         </div>
 
         {/* Avatar */}
         <div className="flex justify-center mb-3">
           <div className="w-[90px] h-[90px] rounded-full overflow-hidden shadow-lg">
             <ProfileAvatar
               avatarUrl={avatar_url}
               fullName={full_name}
               size="xl"
               className="w-full h-full"
               fallbackClassName="bg-gradient-to-br from-gmh-sky to-gmh-slate text-white font-bold text-2xl"
             />
           </div>
         </div>
 
         {/* Name */}
         <h3 className="text-white font-bold text-center text-lg mb-0.5">
           {full_name}
         </h3>
         
         {/* Job Title */}
         <p className="text-gmh-amber text-center text-sm font-medium mb-3">
           {job_title}
         </p>
 
          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {displayTags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-white/15 backdrop-blur-sm text-white/90 text-[9px] font-medium rounded-full border border-white/10"
              >
                {tag}
              </span>
            ))}
            {remainingTags > 0 && (
              <span className="px-2 py-1 bg-white/10 text-white/50 text-[9px] rounded-full border border-white/10">
                +{remainingTags}
              </span>
            )}
         </div>
       </div>
     </div>
   );
 };
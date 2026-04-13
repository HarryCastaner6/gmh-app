 import { Star } from "lucide-react";
 
 interface ProfileStatsBarProps {
   rating: number;
   responseRate: number;
   profileViews: number;
   impactScore: number;
   skillsCount: number;
 }
 
 export const ProfileStatsBar = ({
   rating,
   responseRate,
   profileViews,
   impactScore,
   skillsCount,
 }: ProfileStatsBarProps) => {
   return (
     <div className="bg-gmh-slate rounded-lg p-4 flex items-center justify-between text-white">
       {/* Rating */}
       <div className="text-center">
         <div className="flex items-center justify-center gap-1 mb-1">
           <Star className="w-4 h-4 text-gmh-amber fill-gmh-amber" />
           <span className="text-xl font-bold">{rating.toFixed(1)}</span>
         </div>
         <span className="text-xs text-white/70">Rating</span>
       </div>
 
       {/* Response Rate */}
       <div className="text-center">
         <div className="text-xl font-bold mb-1">{responseRate}%</div>
         <span className="text-xs text-white/70">Response Rate</span>
       </div>
 
       {/* Profile Views */}
       <div className="text-center">
         <div className="text-xl font-bold mb-1">{profileViews}</div>
         <span className="text-xs text-white/70">Profile Views</span>
       </div>
 
       {/* Impact Score */}
       <div className="text-center">
         <div className="text-xl font-bold mb-1">{impactScore}</div>
         <span className="text-xs text-white/70">Impact Score</span>
       </div>
 
       {/* Skills */}
       <div className="text-center">
         <div className="text-xl font-bold mb-1">{skillsCount}</div>
         <span className="text-xs text-white/70">Skills</span>
       </div>
     </div>
   );
 };
 import { useNavigate } from "react-router-dom";
 import { Clock, MapPin } from "lucide-react";
 
 // Import event images
 import fintechEvent from "@/assets/events/fintech-conference.jpg";
 import sportsEvent from "@/assets/events/sports-webinar.jpg";
 import planningEvent from "@/assets/events/planning-meetings.jpg";
 
 interface RelatedEventCardProps {
   id: string;
   title: string;
   date: Date;
   time: string;
   location: string;
   image_url?: string | null;
   imageIndex?: number;
 }
 
 const DEFAULT_IMAGES = [fintechEvent, sportsEvent, planningEvent];
 
 export const RelatedEventCard = ({
   id,
   title,
   date,
   time,
   location,
   image_url,
   imageIndex = 0,
 }: RelatedEventCardProps) => {
   const navigate = useNavigate();
 
   const day = date.getDate();
   const month = date.toLocaleString("en-US", { month: "short" }).toUpperCase();
   const displayImage = image_url || DEFAULT_IMAGES[imageIndex % DEFAULT_IMAGES.length];
 
   return (
     <div
       onClick={() => navigate(`/events/${id}`)}
      className="flex-shrink-0 w-[220px] cursor-pointer group bg-card rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
     >
       {/* Image Container */}
       <div className="relative h-[130px] overflow-hidden">
         <img
           src={displayImage}
           alt={title}
           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
         />
       </div>
 
       {/* Content Row with Date Badge */}
       <div className="flex gap-3 p-3">
         {/* Date Badge */}
         <div className="flex-shrink-0 text-center">
           <div className="text-xl font-bold text-gmh-slate leading-none">{day}</div>
           <div className="text-[10px] font-medium text-gmh-slate">{month}</div>
         </div>
 
         {/* Event Details */}
         <div className="flex-1 min-w-0">
           <h3 className="text-xs font-bold text-gmh-slate mb-1 line-clamp-2 leading-tight">
             {title}
           </h3>
 
           {/* Time */}
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-0.5">
             <Clock className="w-3 h-3" />
             {time}
           </div>
 
           {/* Location */}
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
             <MapPin className="w-3 h-3" />
             {location}
           </div>
         </div>
       </div>
     </div>
   );
 };
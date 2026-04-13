 import { useNavigate } from "react-router-dom";
 import { Clock, MapPin } from "lucide-react";
 
 // Import event images
 import fintechEvent from "@/assets/events/fintech-conference.jpg";
 import sportsEvent from "@/assets/events/sports-webinar.jpg";
 import planningEvent from "@/assets/events/planning-meetings.jpg";
 
 interface EventCardProps {
   id: string;
   title: string;
   date: Date;
   time: string;
   location: string;
   image_url?: string | null;
   imageIndex?: number;
 }
 
 const DEFAULT_IMAGES = [fintechEvent, sportsEvent, planningEvent];
 
 export const EventCard = ({
   id,
   title,
   date,
   time,
   location,
   image_url,
   imageIndex = 0,
 }: EventCardProps) => {
   const navigate = useNavigate();
   
   const day = date.getDate();
   const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
   
   const displayImage = image_url || DEFAULT_IMAGES[imageIndex % DEFAULT_IMAGES.length];
 
   return (
     <div
       onClick={() => navigate(`/events/${id}`)}
       className="flex-shrink-0 w-[220px] cursor-pointer group"
     >
       {/* Image Container - rounded corners */}
       <div className="relative mb-4 rounded-lg overflow-hidden h-[140px]">
         <img
           src={displayImage}
           alt={title}
           className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
         />
       </div>
 
       {/* Content Row with Date Badge */}
       <div className="flex gap-3">
         {/* Date Badge - Large day number with small month */}
         <div className="flex-shrink-0 text-left">
           <div className="text-[32px] font-bold text-gmh-slate leading-none">{day}</div>
           <div className="text-xs font-semibold text-gmh-slate uppercase tracking-wide">{month}</div>
         </div>
 
         {/* Event Details */}
         <div className="flex-1 min-w-0 pt-0.5">
           <h3 className="text-sm font-bold text-gmh-slate mb-2 line-clamp-2 leading-snug">
             {title}
           </h3>
           
           {/* Divider - thin line */}
           <div className="w-full h-px bg-border mb-2" />
           
           {/* Time */}
           <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
             <Clock className="w-3.5 h-3.5" />
             <span>{time}</span>
           </div>
           
           {/* Location */}
           <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
             <MapPin className="w-3.5 h-3.5" />
             <span>{location}</span>
           </div>
         </div>
       </div>
     </div>
   );
 };
import { MapPin, Clock, Ticket, Bell, Mail, Plus } from "lucide-react";
 import { Button } from "@/components/ui/button";
 
 interface EventDetailCardProps {
   title: string;
   date: Date;
   time: string;
   location: string;
   price: number | "free";
   isAttending?: boolean;
   onAttend?: () => void;
   onContact?: () => void;
   onRemind?: () => void;
   coverImage?: string;
 }
 
 export const EventDetailCard = ({
   title,
   date,
   time,
   location,
   price,
   isAttending = false,
   onAttend,
   onContact,
   onRemind,
   coverImage = "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1920&q=80",
 }: EventDetailCardProps) => {
   const day = date.getDate();
   const month = date.toLocaleString("en-US", { month: "short" }).toUpperCase();
   const isFree = price === "free" || price === 0;
 
   return (
     <div className="relative">
       {/* Cover Image */}
      <div className="h-[280px] md:h-[380px] w-full overflow-hidden">
         <img
           src={coverImage}
           alt={title}
           className="w-full h-full object-cover"
         />
       </div>
 
       {/* Content Overlay */}
      <div className="relative bg-card mx-4 md:mx-auto max-w-5xl -mt-24 rounded-2xl shadow-xl p-6 md:p-8">
         <div className="flex flex-col md:flex-row gap-6">
           {/* Date Badge */}
           <div className="flex-shrink-0">
            <div className="w-[120px] h-[140px] bg-card rounded-2xl shadow-lg flex flex-col items-center justify-center border border-border">
               <span className="text-5xl md:text-6xl font-bold text-gmh-slate leading-none">
                 {day}
               </span>
               <span className="text-2xl font-bold text-gmh-slate">
                 {month}
               </span>
               <div className="w-12 h-1 bg-gmh-amber mt-2 rounded-full" />
             </div>
           </div>
 
           {/* Event Info */}
           <div className="flex-1">
             {/* Title */}
             <h1 className="text-2xl md:text-3xl font-bold text-gmh-slate mb-4">
               {title}
             </h1>
 
             {/* Info Row */}
             <div className="flex flex-wrap gap-2 md:gap-4 mb-6">
               {/* Location */}
              <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg text-sm">
                 <MapPin className="w-4 h-4 text-gmh-slate" />
                 <span className="text-gmh-slate font-medium">{location}</span>
               </div>
 
               {/* Time */}
              <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg text-sm">
                 <Clock className="w-4 h-4 text-gmh-slate" />
                 <span className="text-gmh-slate font-medium">{time}</span>
               </div>
 
               {/* Price */}
              <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg text-sm">
                 <Ticket className="w-4 h-4 text-gmh-slate" />
                 <span className="text-gmh-slate font-bold">
                   {isFree ? "FREE" : `$${price}`}
                 </span>
               </div>
 
               {/* Remind Me */}
               <button
                 onClick={onRemind}
                className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-sm hover:bg-muted transition-colors"
               >
                 <Bell className="w-4 h-4 text-gmh-slate" />
                 <span className="text-gmh-slate font-medium">Remind Me</span>
               </button>
             </div>
 
             {/* Action Buttons */}
             <div className="flex flex-wrap gap-3">
               <Button
                 onClick={onAttend}
                 className={`px-8 py-5 text-base font-bold rounded-lg ${
                   isAttending
                    ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                     : "bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate"
                 }`}
               >
                {isAttending && <Plus className="w-4 h-4 mr-1" />}
                {isAttending ? "Attending" : "RSVP Now"}
               </Button>
 
               <Button
                 onClick={onContact}
                 variant="outline"
                className="px-8 py-5 text-base font-medium rounded-lg border-border"
               >
                 <Mail className="w-4 h-4 mr-2" />
                 Contact Host
               </Button>
             </div>
           </div>
         </div>
       </div>
     </div>
   );
 };
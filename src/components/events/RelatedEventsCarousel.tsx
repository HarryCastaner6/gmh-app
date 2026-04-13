 import { useRef, useState } from "react";
 import { ChevronRight } from "lucide-react";
 import { RelatedEventCard } from "./RelatedEventCard";
 
 interface Event {
   id: string;
   title: string;
   date: Date;
   time: string;
   location: string;
   image_url?: string | null;
 }
 
 interface RelatedEventsCarouselProps {
   events: Event[];
 }
 
 export const RelatedEventsCarousel = ({ events }: RelatedEventsCarouselProps) => {
   const scrollRef = useRef<HTMLDivElement>(null);
   const [canScrollRight, setCanScrollRight] = useState(true);
 
   const checkScroll = () => {
     if (scrollRef.current) {
       const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
       setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
     }
   };
 
   const scroll = () => {
     if (scrollRef.current) {
       scrollRef.current.scrollBy({ left: 240, behavior: "smooth" });
       setTimeout(checkScroll, 300);
     }
   };
 
   if (events.length === 0) return null;
 
   return (
     <div className="relative">
       {/* Carousel */}
       <div
         ref={scrollRef}
         onScroll={checkScroll}
         className="flex gap-4 overflow-x-auto pb-4 px-1"
         style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
       >
         {events.map((event, index) => (
           <RelatedEventCard
             key={event.id}
             id={event.id}
             title={event.title}
             date={event.date}
             time={event.time}
             location={event.location}
             image_url={event.image_url}
             imageIndex={index}
           />
         ))}
       </div>
 
       {/* Right Arrow */}
       {canScrollRight && events.length > 4 && (
         <button
           onClick={scroll}
           className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all border border-gray-100"
         >
           <ChevronRight className="w-5 h-5 text-gmh-slate" />
         </button>
       )}
     </div>
   );
 };
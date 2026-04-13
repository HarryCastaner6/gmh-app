 import { useRef, useState } from "react";
 import { ChevronLeft, ChevronRight } from "lucide-react";
 import { EventCard } from "./EventCard";
 
 interface Event {
   id: string;
   title: string;
   date: Date;
   time: string;
   location: string;
   image_url?: string | null;
 }
 
 interface EventCarouselProps {
   title: string;
   events: Event[];
 }
 
 export const EventCarousel = ({ title, events }: EventCarouselProps) => {
   const scrollRef = useRef<HTMLDivElement>(null);
   const [canScrollLeft, setCanScrollLeft] = useState(false);
   const [canScrollRight, setCanScrollRight] = useState(true);
 
   const checkScroll = () => {
     if (scrollRef.current) {
       const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
       setCanScrollLeft(scrollLeft > 0);
       setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
     }
   };
 
   const scroll = (direction: "left" | "right") => {
     if (scrollRef.current) {
       const scrollAmount = 260;
       scrollRef.current.scrollBy({
         left: direction === "left" ? -scrollAmount : scrollAmount,
         behavior: "smooth",
       });
       setTimeout(checkScroll, 300);
     }
   };
 
   if (events.length === 0) return null;
 
   return (
     <div className="mb-10">
       <h3 className="text-lg font-bold text-gmh-slate mb-4">{title}</h3>
       
       <div className="relative">
         {/* Left Arrow */}
         {canScrollLeft && (
           <button
             onClick={() => scroll("left")}
             className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all border border-gray-100"
           >
             <ChevronLeft className="w-5 h-5 text-gmh-slate" />
           </button>
         )}
 
         {/* Carousel */}
         <div
           ref={scrollRef}
           onScroll={checkScroll}
           className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 px-1"
           style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
         >
           {events.map((event, index) => (
             <EventCard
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
             onClick={() => scroll("right")}
             className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all border border-gray-100"
           >
             <ChevronRight className="w-5 h-5 text-gmh-slate" />
           </button>
         )}
       </div>
     </div>
   );
 };
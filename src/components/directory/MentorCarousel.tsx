 import { useRef, useState } from "react";
 import { ChevronLeft, ChevronRight } from "lucide-react";
 import { MentorCard } from "./MentorCard";
 
 interface Mentor {
   id: string;
   full_name: string;
   avatar_url?: string | null;
   job_title?: string;
   expertise_areas?: string[];
   availability_status?: string;
 }
 
 interface MentorCarouselProps {
   title: string;
   mentors: Mentor[];
   onShare?: (id: string, name: string) => void;
 }
 
 export const MentorCarousel = ({ title, mentors, onShare }: MentorCarouselProps) => {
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
 
   if (mentors.length === 0) return null;
 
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
            {mentors.map((mentor) => (
              <MentorCard
                key={mentor.id}
                id={mentor.id}
                full_name={mentor.full_name}
                avatar_url={mentor.avatar_url}
                job_title={mentor.job_title}
                expertise_areas={mentor.expertise_areas}
                availability_status={mentor.availability_status}
                onShare={onShare}
              />
            ))}
          </div>

          {/* Right fade overlay */}
          <div className="absolute right-0 top-0 bottom-0 w-20 pointer-events-none bg-gradient-to-l from-background to-transparent z-[5]" />

          {/* Right Arrow */}
          {canScrollRight && mentors.length > 4 && (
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
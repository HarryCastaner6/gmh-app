 import { useRef, useState } from "react";
 import { ChevronLeft, ChevronRight } from "lucide-react";
 import { CircleCard } from "./CircleCard";
 
 interface Circle {
   id: string;
   name: string;
   description: string | null;
   image_url: string | null;
   price_cents: number;
   current_members: number;
 }
 
 interface CircleCarouselProps {
   title: string;
   circles: Circle[];
 }
 
 export const CircleCarousel = ({ title, circles }: CircleCarouselProps) => {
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
 
   if (circles.length === 0) return null;
 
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
           {circles.map((circle, index) => (
              <CircleCard
                key={circle.id}
                id={circle.id}
                name={circle.name}
                description={circle.description}
                image_url={circle.image_url}
                price_cents={circle.price_cents}
                current_members={circle.current_members}
                is_on_fire={Math.random() > 0.3}
               imageIndex={index}
              />
            ))}
          </div>

          {/* Right fade overlay */}
          <div className="absolute right-0 top-0 bottom-0 w-20 pointer-events-none bg-gradient-to-l from-background to-transparent z-[5]" />

          {/* Right Arrow */}
          {canScrollRight && circles.length > 4 && (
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
 import { useRef, useState } from "react";
 import { ChevronLeft, ChevronRight, Star } from "lucide-react";
 
 interface Testimonial {
   id: string;
   title: string;
   text: string;
   author: string;
   rating: number;
 }
 
 interface TestimonialCarouselProps {
   testimonials: Testimonial[];
 }
 
 const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => {
   return (
     <div className="flex-shrink-0 w-[280px] bg-gray-50 rounded-xl p-6 text-center">
       {/* Stars */}
       <div className="flex justify-center gap-1 mb-3">
         {Array.from({ length: 5 }).map((_, i) => (
           <Star
             key={i}
             className={`w-5 h-5 ${
               i < testimonial.rating
                 ? "text-gmh-amber fill-gmh-amber"
                 : "text-gray-300"
             }`}
           />
         ))}
       </div>
 
       {/* Title */}
       <h4 className="font-bold text-gmh-slate mb-2">{testimonial.title}</h4>
 
       {/* Text */}
       <p className="text-gray-600 text-sm italic mb-4 line-clamp-4">
         {testimonial.text}
       </p>
 
       {/* Author */}
       <p className="text-gray-500 text-sm">- {testimonial.author}</p>
     </div>
   );
 };
 
 export const TestimonialCarousel = ({ testimonials }: TestimonialCarouselProps) => {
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
       const scrollAmount = 300;
       scrollRef.current.scrollBy({
         left: direction === "left" ? -scrollAmount : scrollAmount,
         behavior: "smooth",
       });
       setTimeout(checkScroll, 300);
     }
   };
 
   if (testimonials.length === 0) return null;
 
   return (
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
         {testimonials.map((testimonial) => (
           <TestimonialCard key={testimonial.id} testimonial={testimonial} />
         ))}
       </div>
 
       {/* Right Arrow */}
       {canScrollRight && testimonials.length > 3 && (
         <button
           onClick={() => scroll("right")}
           className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-all border border-gray-100"
         >
           <ChevronRight className="w-5 h-5 text-gmh-slate" />
         </button>
       )}
     </div>
   );
 };
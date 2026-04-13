  import { useState, useRef } from "react";
  import { useNavigate } from "react-router-dom";
  import { ChevronLeft, ChevronRight } from "lucide-react";
  
  interface LeaderMember {
    name: string;
    tagline: string;
    image: string;
    profileSlug: string;
  }
 
 export const LeadershipCarousel = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
   const [canScrollLeft, setCanScrollLeft] = useState(false);
   const [canScrollRight, setCanScrollRight] = useState(true);
    
    const leaders: LeaderMember[] = [
      {
        name: "SOPHIA ERIK",
        tagline: "FIND YOUR CALLING",
        image: "/lovable-uploads/sophia-erik-about.jpg",
        profileSlug: "/mentor/sophia-erik"
      },
      {
        name: "ABEL PRIETO",
        tagline: "DO THE IMPOSSIBLE",
        image: "/lovable-uploads/abel-prieto-about.jpg",
        profileSlug: "/mentor/abel-prieto"
      },
      {
        name: "LORI FALK",
        tagline: "QUANTUM CREATIVITY",
        image: "/lovable-uploads/lori-falk-about.jpg",
        profileSlug: "/mentor/lori-daniel-falk"
      },
      {
        name: "HARRY CASTANER",
        tagline: "TECH-ARCHITECT",
        image: "/lovable-uploads/harry-castaner-about.jpg",
        profileSlug: "/mentor/harry-castaner"
      },
      {
        name: "AUGUSTUS PALLANTE",
        tagline: "CREATIVE VISIONARY",
        image: "/lovable-uploads/augustus-pallante-about.jpg",
        profileSlug: "/mentor/augustus-pallante"
      },
      {
        name: "JOHN COMBS III",
        tagline: "BUILD AN EMPIRE",
        image: "/lovable-uploads/john-combs-about.jpg",
        profileSlug: "/mentor/j.-john-combs-iii,-j.d."
      }
    ];
 
  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

   const scroll = (direction: 'left' | 'right') => {
     if (scrollRef.current) {
       const scrollAmount = 300;
       scrollRef.current.scrollBy({
         left: direction === 'left' ? -scrollAmount : scrollAmount,
         behavior: 'smooth'
       });
      setTimeout(checkScroll, 300);
     }
   };
 
   return (
    <section className="relative overflow-hidden">
      {/* Wave transition from white to light blue */}
      <div className="w-full bg-background">
        <svg viewBox="0 0 1440 120" fill="none" className="w-full block" preserveAspectRatio="none" style={{ height: '100px' }}>
          <path 
            d="M0 120C360 40 720 0 1080 40C1260 60 1380 90 1440 100L1440 120L0 120Z" 
            fill="hsl(213 56% 93%)"
          />
        </svg>
      </div>

      {/* Content on light blue background */}
      <div className="py-16 relative" style={{ background: 'linear-gradient(180deg, hsl(213 56% 93%) 0%, white 50%, hsl(213 56% 93%) 100%)' }}>
      {/* Decorative curved lines on right */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/3 h-full pointer-events-none opacity-20">
        <svg viewBox="0 0 200 400" fill="none" className="w-full h-full">
          <path d="M200 0 Q100 200 200 400" stroke="hsl(213 56% 80%)" strokeWidth="1" fill="none" />
          <path d="M220 0 Q120 200 220 400" stroke="hsl(213 56% 80%)" strokeWidth="1" fill="none" />
        </svg>
      </div>
      
       <div className="container mx-auto px-4">
         <div className="text-center mb-12">
           <h2 className="text-4xl md:text-5xl font-bold text-gmh-slate mb-4">
             Leadership Team
           </h2>
           <p className="text-gray-600 text-lg">
             Meet the visionary leadership team behind Get Myself Help
           </p>
         </div>
         
         <div className="relative">
           {/* Left Arrow */}
           <button 
             onClick={() => scroll('left')}
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all -translate-x-2 md:-translate-x-4 ${!canScrollLeft ? 'opacity-50' : ''}`}
           >
             <ChevronLeft className="w-6 h-6 text-gmh-slate" />
           </button>
           
           {/* Right Arrow */}
           <button 
             onClick={() => scroll('right')}
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all translate-x-2 md:translate-x-4 ${!canScrollRight ? 'opacity-50' : ''}`}
           >
             <ChevronRight className="w-6 h-6 text-gmh-slate" />
           </button>
           
           {/* Carousel */}
           <div 
             ref={scrollRef}
            onScroll={checkScroll}
             className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-8"
             style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
           >
             {leaders.map((leader, index) => (
               <div 
                 key={index}
                 className="flex-shrink-0 w-[200px] md:w-[220px] aspect-[3/4] rounded-xl overflow-hidden relative group cursor-pointer shadow-xl"
                  onClick={() => navigate(leader.profileSlug)}
               >
                 <img 
                   src={leader.image} 
                   alt={leader.name}
                   className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                 />
                 
                  {/* Hover overlay only */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
               </div>
             ))}
           </div>
         </div>
       </div>
      </div>
    </section>
   );
 };
  import { Loader2, CircleDot, Plus, Star } from "lucide-react";
  import { Link } from "react-router-dom";
  import { Button } from "@/components/ui/button";
  import { CircleCarousel } from "./CircleCarousel";

// Import circle images for static cards
import aiTechCircle from "@/assets/circles/ai-tech-circle.jpg";
import writingCircle from "@/assets/circles/writing-circle.jpg";
import leadershipCircle from "@/assets/circles/leadership-circle.jpg";
import foundingCircle from "@/assets/circles/founding-circle.jpg";

const DEFAULT_IMAGES = [foundingCircle, aiTechCircle, writingCircle, leadershipCircle];

// FYM's official recommended circle IDs
const FYM_RECOMMENDED_CIRCLE_IDS = [
  "aac23732-0adf-4f0d-8367-4ee408e167c7", // FYM | The Bug Center
  "ce91ee98-22a7-45c0-991c-379b17fe18e8", // FORTUNE FOUNDING CIRCLE
  "95faf99a-b1e8-4ffa-8a2d-b78c6aca65c1", // The Mentor Circle
];

 interface Circle {
   id: string;
   name: string;
   description: string | null;
   short_description: string | null;
   image_url: string | null;
   price_cents: number;
   current_members: number;
   created_at?: string;
   topic?: string;
   tags?: string[] | null;
 }
 
 interface CircleDirectoryContentProps {
   circles: Circle[];
   loading: boolean;
   hasActiveFilters: boolean;
   onClearFilters: () => void;
   category: string;
  isMentor?: boolean;
 }
 
 export const CircleDirectoryContent = ({
   circles,
   loading,
   hasActiveFilters,
   onClearFilters,
   category,
  isMentor = false,
 }: CircleDirectoryContentProps) => {
  const MentorAddButton = () => (
    isMentor ? (
      <Link to="/create-circle">
        <Button className="bg-[hsl(224,70%,50%)] hover:bg-[hsl(224,70%,42%)] text-white gap-2 text-base px-6 py-3 h-auto font-bold rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105">
          <Plus className="h-4 w-4" />
          Create Circle
        </Button>
      </Link>
    ) : null
  );

   if (loading) {
     return (
      <>
        <div className="flex justify-end mb-4">
          <MentorAddButton />
        </div>
        <div className="text-center py-16">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-gmh-amber" />
          <p className="text-muted-foreground">Loading circles...</p>
        </div>
      </>
     );
   }
 
   if (circles.length === 0) {
     return (
      <>
        <div className="flex justify-end mb-4">
          <MentorAddButton />
        </div>
        <div className="text-center py-16">
          <CircleDot className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No circles found</h3>
          <p className="text-muted-foreground mb-4">
            {hasActiveFilters ? "Try adjusting your search" : "New circles coming soon!"}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={onClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </>
     );
   }
 
   // FYM Circles tab — show only recommended circles
   if (category === "fym") {
     const fymCircles = circles.filter(c => FYM_RECOMMENDED_CIRCLE_IDS.includes(c.id));
     return (
      <>
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-gmh-amber fill-gmh-amber" />
              <h3 className="text-lg font-bold text-gmh-slate">Join The Right FYM Circles</h3>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Official circles curated by the Get Myself Help team — free to join.
            </p>
          </div>
          <MentorAddButton />
        </div>
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
           {fymCircles.map((circle, index) => (
            <CircleCardStatic
              key={circle.id}
              id={circle.id}
              name={circle.name}
              description={circle.short_description || circle.description}
              image_url={circle.image_url}
              price_cents={circle.price_cents}
              current_members={circle.current_members}
              imageIndex={index}
              isFymPick
            />
          ))}
        </div>
        {fymCircles.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No FYM circles available yet.</p>
          </div>
        )}
      </>
     );
   }

   // If specific category is selected, show as single grid
   if (category !== "all") {
     return (
      <>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gmh-slate uppercase">{category}</h3>
          <MentorAddButton />
        </div>
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {circles.map((circle, index) => (
             <CircleCardStatic
               key={circle.id}
               id={circle.id}
               name={circle.name}
               description={circle.short_description || circle.description}
               image_url={circle.image_url}
               price_cents={circle.price_cents}
               current_members={circle.current_members}
                imageIndex={index}
             />
           ))}
         </div>
      </>
     );
   }
 
    // FYM recommended circles — always shown first
    const fymRecommended = circles.filter(c => FYM_RECOMMENDED_CIRCLE_IDS.includes(c.id));
    const nonRecommended = circles.filter(c => !FYM_RECOMMENDED_CIRCLE_IDS.includes(c.id));

    // Organize remaining circles into sections
    const highlighted = nonRecommended.slice(0, 8);
    const suggested = nonRecommended.slice(2, 10);
    const recentlyAdded = [...nonRecommended].sort((a, b) => 
      new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    ).slice(0, 8);
    const onFire = nonRecommended.filter(() => Math.random() > 0.5).slice(0, 8);
    const largest = [...nonRecommended].sort((a, b) => 
      (b.current_members || 0) - (a.current_members || 0)
    ).slice(0, 8);
  
    return (
     <div>
       <div className="flex justify-end mb-4">
         <MentorAddButton />
       </div>

        {/* FYM Recommended Section */}
        {fymRecommended.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-gmh-amber fill-gmh-amber" />
              <h3 className="text-lg font-bold text-gmh-slate">Join The Right FYM Circles</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4 -mt-2">
              Official circles curated by the Get Myself Help team — free to join.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {fymRecommended.map((circle, index) => (
                <CircleCardStatic
                  key={circle.id}
                  id={circle.id}
                  name={circle.name}
                  description={circle.short_description || circle.description}
                  image_url={circle.image_url}
                  price_cents={circle.price_cents}
                  current_members={circle.current_members}
                  imageIndex={index}
                  isFymPick
                />
              ))}
            </div>
          </div>
        )}

        <CircleCarousel title="Highlighted" circles={highlighted} />
        <CircleCarousel title="Suggested for you" circles={suggested} />
        <CircleCarousel title="Recently added" circles={recentlyAdded} />
        <CircleCarousel title="ON FIRE" circles={onFire} />
        <CircleCarousel title="Largest" circles={largest} />
      </div>
    );
 };
 
 // Static version for grid display
  const CircleCardStatic = ({
    id,
    name,
    description,
    image_url,
    price_cents,
    current_members,
   imageIndex = 0,
   isFymPick = false,
  }: {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    price_cents: number;
    current_members: number;
   imageIndex?: number;
   isFymPick?: boolean;
  }) => {
    const isFree = price_cents === 0;
    const activeThisWeek = Math.floor(Math.random() * 15) + 3;
   const displayImage = image_url || DEFAULT_IMAGES[imageIndex % DEFAULT_IMAGES.length];
  
    return (
      <a href={`/circles/${id}`} className="block group">
        <div className="relative mx-auto mb-3">
          <div className={`w-[160px] h-[160px] mx-auto rounded-full overflow-hidden shadow-lg ${isFymPick ? "ring-3 ring-gmh-amber ring-offset-2" : ""}`}>
            <img
             src={displayImage}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
  
          <div className="absolute top-1 left-1 flex items-center gap-1 px-1.5 py-0.5 bg-gmh-slate text-white text-[9px] font-medium rounded-full">
            {isFymPick ? "⭐ FYM Pick" : "🔥 On fire"}
          </div>
  
          <div className={`absolute top-1 right-1 px-2 py-0.5 text-[10px] font-bold rounded-full ${
            isFree ? "bg-gmh-slate text-white" : "bg-gmh-amber text-gmh-slate"
          }`}>
            {isFree ? "Free" : `$${(price_cents / 100).toFixed(0)}`}
          </div>
        </div>
  
        <h3 className="text-sm font-bold text-gmh-slate text-center mb-1 line-clamp-2">{name}</h3>
        <p className="text-[11px] text-muted-foreground text-center line-clamp-2 mb-2 px-1">{description}</p>
        <div className="w-2/3 mx-auto h-px bg-border mb-1.5" />
        <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
          <span>👥 {current_members || 15}</span>
          <span>💬 {activeThisWeek}</span>
        </div>
      </a>
    );
  };
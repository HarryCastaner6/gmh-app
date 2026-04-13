 import { Loader2, Users } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { MentorCarousel } from "./MentorCarousel";
 
 interface Mentor {
   id: string;
   full_name: string;
   avatar_url?: string | null;
   verification_data?: {
     job_title?: string;
     expertise_areas?: string[];
   };
   availability_status?: string;
   is_partner?: boolean;
 }
 
 interface MentorDirectoryContentProps {
   mentors: Mentor[];
   loading: boolean;
   hasActiveFilters: boolean;
   onClearFilters: () => void;
   onShare?: (id: string, name: string) => void;
 }
 
 export const MentorDirectoryContent = ({
   mentors,
   loading,
   hasActiveFilters,
   onClearFilters,
   onShare,
 }: MentorDirectoryContentProps) => {
   if (loading) {
     return (
       <div className="text-center py-16">
         <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-gmh-amber" />
         <p className="text-muted-foreground">Discovering mentors...</p>
       </div>
     );
   }
 
   if (mentors.length === 0) {
     return (
       <div className="text-center py-16">
         <Users className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
         <h3 className="text-xl font-semibold text-foreground mb-2">No mentors found</h3>
         <p className="text-muted-foreground mb-4">
           {hasActiveFilters ? "Try adjusting your search or filters" : "Our community is growing!"}
         </p>
         {hasActiveFilters && (
           <Button variant="outline" onClick={onClearFilters}>Clear filters</Button>
         )}
       </div>
     );
   }
 
  const uniqueMentors = mentors.filter(
    (mentor, index, allMentors) =>
      allMentors.findIndex((candidate) => candidate.id === mentor.id) === index,
  );

  // Transform mentors for carousel display
  const carouselMentors = uniqueMentors.map((m) => ({
    id: m.id,
    full_name: m.full_name,
    avatar_url: m.avatar_url,
    job_title: m.verification_data?.job_title || (m.is_partner ? "Partner" : "Mentor"),
    expertise_areas: m.verification_data?.expertise_areas || [],
    availability_status: m.availability_status || "available",
  }));

  if (hasActiveFilters) {
    return (
      <div>
        <MentorCarousel title={`Search results (${carouselMentors.length})`} mentors={carouselMentors} onShare={onShare} />
      </div>
    );
  }

  // Create different sections (in production, these would be based on actual criteria)
  const highlighted = carouselMentors.slice(0, Math.min(10, carouselMentors.length));
  const suggested = [...carouselMentors].reverse().slice(0, Math.min(10, carouselMentors.length));
  const recentlyAdded = carouselMentors.slice(0, Math.min(8, carouselMentors.length));
  const onFire = carouselMentors.slice(0, Math.min(10, carouselMentors.length));
  const largest = [...carouselMentors].slice(0, Math.min(6, carouselMentors.length));

  return (
    <div>
      <MentorCarousel title="Highlighted" mentors={highlighted} onShare={onShare} />
      <MentorCarousel title="Suggested for you" mentors={suggested} onShare={onShare} />
      <MentorCarousel title="Recently added" mentors={recentlyAdded} onShare={onShare} />
      <MentorCarousel title="ON FIRE" mentors={onFire} onShare={onShare} />
      <MentorCarousel title="Largest" mentors={largest} onShare={onShare} />
    </div>
  );
 };
 import { CircleCard } from "@/components/directory/CircleCard";
 
 interface Circle {
   id: string;
   name: string;
   description: string | null;
   image_url: string | null;
   price_cents: number;
   current_members: number;
 }
 
 interface RelatedCirclesSectionProps {
   circles: Circle[];
 }
 
 export function RelatedCirclesSection({ circles }: RelatedCirclesSectionProps) {
   if (circles.length === 0) return null;
 
   return (
     <section className="py-12 bg-background">
       <div className="max-w-5xl mx-auto px-4 md:px-6">
         <h2 className="text-2xl font-bold text-foreground mb-2">Other Suggested Circles</h2>
         <div className="w-full h-px bg-border mb-8" />
 
         <div className="flex gap-6 overflow-x-auto pb-4" style={{ scrollbarWidth: "none" }}>
           {circles.map((circle, index) => (
             <CircleCard
               key={circle.id}
               id={circle.id}
               name={circle.name}
               description={circle.description}
               image_url={circle.image_url}
               price_cents={circle.price_cents}
               current_members={circle.current_members}
               is_on_fire={index < 3}
               imageIndex={index}
             />
           ))}
         </div>
       </div>
     </section>
   );
 }
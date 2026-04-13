 import { useState } from "react";
 import { useParams, useNavigate } from "react-router-dom";
 import { Header } from "@/components/navigation/Header";
 import { FooterSection } from "@/components/sections/FooterSection";
 import { EventDetailCard } from "@/components/events/EventDetailCard";
 import { EventTabs } from "@/components/events/EventTabs";
 import { RelatedEventsCarousel } from "@/components/events/RelatedEventsCarousel";
 import { useToast } from "@/hooks/use-toast";
 
 // Import event images
 import fintechEvent from "@/assets/events/fintech-conference.jpg";
 import sportsEvent from "@/assets/events/sports-webinar.jpg";
 import planningEvent from "@/assets/events/planning-meetings.jpg";
 
 // Sample event data - in production this would come from the database
 const sampleEvents = {
   "fintech-conference": {
     id: "fintech-conference",
     title: "Fintech and Key Investment Conference",
     date: new Date("2025-01-17"),
     time: "1:00PM - 2:00PM",
     location: "Washington D.C.",
     price: "free" as const,
     coverImage: fintechEvent,
     description: `Recipe and memory group. We have an extensive archive of recipes of almost 15 years. We like hearing about the past, how the elders lived. Nothing fancy here, just people trying to put food on the table. Hunger is universal, let's solve it one recipe at a time. Comfort food found here, please post yours. Welcome from my grandma' table, it has been feeding my family for 300 years!
 
 The Best American Short Stories, and The New York Times Magazine. For more than a decade she has taught creative writing at the university level and led workshops at Tin House, Bread Loaf, and the Kenyon Review Young Writers program. Students and colleagues alike praise her ability to provide incisive, encouraging feedback that helps writers discover and refine their unique voices.`,
     host: {
       name: "John Smith",
       avatar: null,
     },
   },
   "sports-webinar": {
     id: "sports-webinar",
     title: "Sports Management Information Webinar",
     date: new Date("2025-01-19"),
     time: "4:00 PM - 5:00 PM",
     location: "NYC, NY",
     price: "free" as const,
     coverImage: sportsEvent,
     description: "Learn the fundamentals of sports management and career opportunities in this exciting field.",
     host: {
       name: "Jane Doe",
       avatar: null,
     },
   },
   "planning-meetings": {
     id: "planning-meetings",
     title: "Planning and Facilitating Effective Meetings",
     date: new Date("2025-01-20"),
     time: "8:00 PM - 9:00 PM",
     location: "Philadelphia, PA",
     price: 25,
     coverImage: planningEvent,
     description: "Master the art of running productive meetings that drive results.",
     host: {
       name: "Bob Wilson",
       avatar: null,
     },
   },
 };
 
 // Related events for carousel
 const relatedEvents = [
   {
     id: "fintech-conference",
     title: "Fintech and Key Investment Conference",
     date: new Date("2025-01-17"),
     time: "1:00 PM - 2:00 PM",
     location: "Washington D.C.",
     image_url: fintechEvent,
   },
   {
     id: "sports-webinar",
     title: "Sports Management Information Webinar",
     date: new Date("2025-01-19"),
     time: "4:00 PM - 5:00 PM",
     location: "NYC, NY",
     image_url: sportsEvent,
   },
   {
     id: "planning-meetings",
     title: "Planning and Facilitating Effective Meetings",
     date: new Date("2025-01-20"),
     time: "8:00 PM - 9:00 PM",
     location: "Philadelphia, PA",
     image_url: planningEvent,
   },
   {
     id: "fintech-conference-2",
     title: "Fintech and Key Investment Conference",
     date: new Date("2025-01-17"),
     time: "1:00 PM - 2:00 PM",
     location: "Washington D.C.",
     image_url: fintechEvent,
   },
 ];
 
 export default function EventDetailPage() {
   const { eventId } = useParams();
   const navigate = useNavigate();
   const { toast } = useToast();
   const [activeTab, setActiveTab] = useState("About Event");
   const [isAttending, setIsAttending] = useState(false);
   const [showFullDescription, setShowFullDescription] = useState(false);
 
   // Get event data or fallback to default
   const event = eventId && sampleEvents[eventId as keyof typeof sampleEvents]
     ? sampleEvents[eventId as keyof typeof sampleEvents]
     : sampleEvents["fintech-conference"];
 
   const handleAttend = () => {
     setIsAttending(!isAttending);
     toast({
       title: isAttending ? "RSVP Cancelled" : "RSVP Confirmed!",
       description: isAttending
         ? "You've cancelled your RSVP for this event."
         : "You're now attending this event. Check your email for details.",
     });
   };
 
   const handleContact = () => {
     toast({
       title: "Contact Host",
       description: "Opening contact form...",
     });
   };
 
   const handleRemind = () => {
     toast({
       title: "Reminder Set!",
       description: "We'll remind you before the event starts.",
     });
   };
 
   return (
     <div className="min-h-screen bg-background">
       <Header />
 
       <main className="pt-32 md:pt-36">
         {/* Hero with Date Badge */}
         <EventDetailCard
           title={event.title}
           date={event.date}
           time={event.time}
           location={event.location}
           price={event.price}
           isAttending={isAttending}
           onAttend={handleAttend}
           onContact={handleContact}
           onRemind={handleRemind}
           coverImage={event.coverImage}
         />
 
         {/* Tabs */}
         <EventTabs activeTab={activeTab} onTabChange={setActiveTab} />
 
         {/* Tab Content */}
         <section className="py-8 bg-background">
           <div className="max-w-5xl mx-auto px-4">
             {activeTab === "About Event" && (
               <div>
                 <p
                   className={`text-foreground leading-relaxed ${
                     !showFullDescription ? "line-clamp-4" : ""
                   }`}
                 >
                   {event.description}
                 </p>
                 <button
                   onClick={() => setShowFullDescription(!showFullDescription)}
                   className="text-gmh-slate font-semibold mt-3 hover:underline"
                 >
                   {showFullDescription ? "See less" : "Read more"}
                 </button>
               </div>
             )}
 
              {activeTab === "Code of Conduct" && (
                <div className="text-muted-foreground">
                  <p>Event code of conduct and guidelines will be displayed here.</p>
                </div>
             )}
 
             {activeTab === "Discussion" && (
               <div className="text-muted-foreground">
                 <p>Discussion board for this event coming soon...</p>
               </div>
             )}
 
             {activeTab === "Attendees" && (
               <div className="text-muted-foreground">
                 <p>Attendee list will be displayed here.</p>
               </div>
             )}
 
             {activeTab === "Host's Events" && (
               <div className="text-muted-foreground">
                 <p>Other events from this host will be displayed here.</p>
               </div>
             )}
           </div>
         </section>
 
         {/* Related Events */}
         <section className="py-12 bg-background">
           <div className="max-w-5xl mx-auto px-4">
             <h2 className="text-2xl font-bold text-gmh-slate mb-2">
               Related Events
             </h2>
             <div className="w-full h-px bg-border mb-8" />
 
             <RelatedEventsCarousel events={relatedEvents} />
           </div>
         </section>
       </main>
 
       <FooterSection />
     </div>
   );
 }
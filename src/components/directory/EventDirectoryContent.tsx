 import { Button } from "@/components/ui/button";
 import { EventCarousel } from "./EventCarousel";
 import { useNavigate } from "react-router-dom";
 
 // Mock events data for display
 const MOCK_EVENTS = [
   {
     id: "1",
     title: "Fintech and Key Investment Conference",
     date: new Date(2025, 0, 17),
     time: "1:00 PM - 2:00 PM",
     location: "Washington D.C.",
   },
   {
     id: "2",
     title: "Sports Management Information Webinar",
     date: new Date(2025, 0, 19),
     time: "4:00 PM - 5:00 PM",
     location: "NYC, NY",
   },
   {
     id: "3",
     title: "Planning and Facilitating Effective Meetings",
     date: new Date(2025, 0, 20),
     time: "8:00 PM - 9:00 PM",
     location: "Philadelphia, PA",
   },
   {
     id: "4",
     title: "Leadership Development Workshop",
     date: new Date(2025, 0, 22),
     time: "2:00 PM - 4:00 PM",
     location: "Boston, MA",
   },
   {
     id: "5",
     title: "AI in Business Summit",
     date: new Date(2025, 0, 25),
     time: "10:00 AM - 12:00 PM",
     location: "San Francisco, CA",
   },
   {
     id: "6",
     title: "Startup Pitch Night",
     date: new Date(2025, 0, 28),
     time: "6:00 PM - 8:00 PM",
     location: "Austin, TX",
   },
 ];
 
 export const EventDirectoryContent = () => {
   const navigate = useNavigate();
   
   // Create different sections using the mock data
   const highlighted = MOCK_EVENTS.slice(0, 6);
   const suggested = [...MOCK_EVENTS].reverse().slice(0, 6);
   const recentlyAdded = MOCK_EVENTS.slice(1, 6);
   const onFire = MOCK_EVENTS.slice(0, 5);
   const largest = [...MOCK_EVENTS].slice(0, 4);
 
   return (
     <div>
       <EventCarousel title="Highlighted" events={highlighted} />
       <EventCarousel title="Suggested for you" events={suggested} />
       <EventCarousel title="Recently added" events={recentlyAdded} />
       <EventCarousel title="ON FIRE" events={onFire} />
       <EventCarousel title="Largest" events={largest} />
       
       {/* View All Events Button */}
       <div className="flex justify-end mt-8">
         <Button
           variant="outline"
           className="bg-gray-100 hover:bg-gray-200 text-gmh-slate border-0 font-medium"
           onClick={() => navigate('/events')}
         >
           View All Events
         </Button>
       </div>
     </div>
   );
 };
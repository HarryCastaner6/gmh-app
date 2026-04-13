 interface EventTabsProps {
   activeTab: string;
   onTabChange: (tab: string) => void;
   tabs?: string[];
 }
 
 export const EventTabs = ({
   activeTab,
   onTabChange,
   tabs = ["About Event", "Code of Conduct", "Discussion", "Attendees", "Host's Events"],
 }: EventTabsProps) => {
   return (
    <div className="border-b border-border bg-card">
       <div className="max-w-5xl mx-auto px-4">
         <div className="flex gap-6 md:gap-8 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
           {tabs.map((tab) => (
             <button
               key={tab}
               onClick={() => onTabChange(tab)}
               className={`py-4 text-sm md:text-base font-medium whitespace-nowrap transition-colors relative ${
                 activeTab === tab
                   ? "text-gmh-slate"
                : "text-muted-foreground hover:text-foreground"
               }`}
             >
               {tab}
               {activeTab === tab && (
                 <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gmh-slate" />
               )}
             </button>
           ))}
         </div>
       </div>
     </div>
   );
 };
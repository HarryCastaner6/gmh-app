 import { useState } from "react";
 import { ChevronDown } from "lucide-react";
 import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
 } from "@/components/ui/dropdown-menu";
 import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
 } from "@/components/ui/tooltip";
 
 interface CircleDirectoryTabsProps {
   activeTab: string;
   onTabChange: (tab: string) => void;
   circleCategory: string;
   onCategoryChange: (category: string) => void;
   categoryCounts: Record<string, number>;
 }
 
const CIRCLE_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "fym", label: "⭐ FYM Circles" },
  { key: "new", label: "New" },
  { key: "trending", label: "Trending" },
  { key: "leadership", label: "Leadership" },
  { key: "law", label: "Law" },
  { key: "ai", label: "A.I." },
  { key: "technology", label: "Technology" },
  { key: "hobbies", label: "Hobbies" },
  { key: "art", label: "Art" },
  { key: "mathematics", label: "Mathematics" },
  { key: "nursing", label: "Nursing" },
];
 
 export const CircleDirectoryTabs = ({
   activeTab,
   onTabChange,
   circleCategory,
   onCategoryChange,
   categoryCounts,
 }: CircleDirectoryTabsProps) => {
   const [dropdownOpen, setDropdownOpen] = useState(false);
 
    return (
      <div className="flex items-center justify-center gap-4 sm:gap-8 border-b border-gray-200 mb-8">
        {/* Mentors Tab */}
        <button
          onClick={() => onTabChange("mentors")}
           className={`pb-3 text-sm sm:text-base font-semibold transition-colors relative ${
             activeTab === "mentors"
               ? "text-gmh-amber"
               : "text-gmh-slate hover:text-gmh-slate/70"
           }`}
        >
          Mentors
          {activeTab === "mentors" && (
             <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gmh-amber" />
          )}
        </button>
 
      {/* Circles Tab with Dropdown - clicking text navigates, clicking arrow opens dropdown */}
      <div className="relative flex items-center">
        <button
          onClick={() => onTabChange("circles")}
           className={`pb-3 text-base font-semibold transition-colors relative ${
             activeTab === "circles"
               ? "text-gmh-amber"
               : "text-gmh-slate hover:text-gmh-slate/70"
           }`}
        >
          Circles
          {activeTab === "circles" && (
             <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gmh-amber" />
          )}
        </button>
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <button
               className={`pb-3 ml-1 transition-colors ${
                 activeTab === "circles"
                   ? "text-gmh-amber"
                   : "text-gmh-slate hover:text-gmh-slate/70"
               }`}
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" className="w-48 bg-white shadow-lg rounded-lg border border-gray-100 z-50">
            {CIRCLE_CATEGORIES.map((cat) => (
              <DropdownMenuItem
                key={cat.key}
                onClick={() => {
                  onCategoryChange(cat.key);
                  onTabChange("circles");
                }}
                className={`cursor-pointer ${circleCategory === cat.key ? 'bg-border text-gmh-slate font-medium' : ''}`}
              >
                {cat.label}
                {categoryCounts[cat.key] !== undefined && (
                  <span className="ml-auto text-gray-400 text-sm">
                    ({categoryCounts[cat.key]})
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
 
        {/* Events Tab - Coming Soon (greyed out) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="pb-3 text-sm sm:text-base font-semibold text-gray-300 cursor-default select-none">
              Events
            </span>
          </TooltipTrigger>
          <TooltipContent>Coming soon</TooltipContent>
        </Tooltip>

        {/* Content Tab - Coming Soon (greyed out) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="pb-3 text-sm sm:text-base font-semibold text-gray-300 cursor-default select-none">
              Content
            </span>
          </TooltipTrigger>
          <TooltipContent>Coming soon</TooltipContent>
        </Tooltip>
      </div>
   );
 };
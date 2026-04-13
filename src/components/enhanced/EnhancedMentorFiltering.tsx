import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Filter, 
  Search, 
  X, 
  Star,
  DollarSign,
  Clock,
  MapPin,
  Briefcase,
  GraduationCap,
  Users,
  Brain
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface FilterState {
  search: string;
  expertise: string[];
  industries: string[];
  experience: [number, number];
  priceRange: [number, number];
  rating: number;
  availability: string[];
  timezone: string;
  languages: string[];
  mentorshipStyle: string[];
  company: string[];
  education: string[];
}

const expertiseOptions = [
  "Product Management", "Software Engineering", "Data Science", "Marketing",
  "Sales", "Design", "Leadership", "Entrepreneurship", "Finance", "Operations",
  "Strategy", "Business Development", "HR", "Customer Success", "DevOps"
];

const industryOptions = [
  "Technology", "Healthcare", "Finance", "E-commerce", "SaaS", "Fintech",
  "EdTech", "AI/ML", "Blockchain", "Gaming", "Media", "Retail", "Manufacturing"
];

const availabilityOptions = [
  { id: "weekdays", label: "Weekdays" },
  { id: "weekends", label: "Weekends" },
  { id: "evenings", label: "Evenings" },
  { id: "mornings", label: "Mornings" },
  { id: "flexible", label: "Flexible" }
];

const mentorshipStyleOptions = [
  { id: "structured", label: "Structured Program" },
  { id: "casual", label: "Casual Conversations" },
  { id: "project-based", label: "Project-Based" },
  { id: "goal-oriented", label: "Goal-Oriented" },
  { id: "career-focused", label: "Career Development" }
];

const languageOptions = [
  "English", "Spanish", "French", "German", "Portuguese", "Italian",
  "Chinese", "Japanese", "Korean", "Hindi", "Arabic", "Russian"
];

const topCompanies = [
  "Google", "Microsoft", "Amazon", "Apple", "Meta", "Netflix", "Tesla",
  "Stripe", "Airbnb", "Uber", "Spotify", "Slack", "Zoom", "Shopify"
];

interface EnhancedMentorFilteringProps {
  onFiltersChange: (filters: FilterState) => void;
  onClearFilters: () => void;
  activeFiltersCount: number;
}

export const EnhancedMentorFiltering = ({ 
  onFiltersChange, 
  onClearFilters, 
  activeFiltersCount 
}: EnhancedMentorFilteringProps) => {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    expertise: [],
    industries: [],
    experience: [0, 20],
    priceRange: [0, 500],
    rating: 0,
    availability: [],
    timezone: "",
    languages: [],
    mentorshipStyle: [],
    company: [],
    education: []
  });

  const [expandedSections, setExpandedSections] = useState<string[]>([
    "expertise", "price", "rating"
  ]);

  const updateFilter = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const toggleArrayFilter = (key: keyof FilterState, value: string) => {
    const currentArray = filters[key] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    updateFilter(key, newArray);
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const clearAllFilters = () => {
    const emptyFilters: FilterState = {
      search: "",
      expertise: [],
      industries: [],
      experience: [0, 20],
      priceRange: [0, 500],
      rating: 0,
      availability: [],
      timezone: "",
      languages: [],
      mentorshipStyle: [],
      company: [],
      education: []
    };
    setFilters(emptyFilters);
    onClearFilters();
  };

  return (
    <Card className="shadow-card border-border sticky top-8 max-h-[calc(100vh-2rem)] overflow-y-auto">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="w-5 h-5 text-purple-600" />
            Smart Filters
          </CardTitle>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                {activeFiltersCount} active
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-muted-foreground hover:text-red-600"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Search className="w-4 h-4" />
            Search
          </Label>
          <Input
            placeholder="Search mentors, skills, companies..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="bg-background border-border"
          />
        </div>

        <Separator />

        {/* Expertise */}
        <Collapsible
          open={expandedSections.includes('expertise')}
          onOpenChange={() => toggleSection('expertise')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
            <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
              <Briefcase className="w-4 h-4" />
              Expertise ({filters.expertise.length})
            </Label>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Filter className="w-3 h-3" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
              {expertiseOptions.map((skill) => (
                <div key={skill} className="flex items-center space-x-2">
                  <Checkbox
                    id={`expertise-${skill}`}
                    checked={filters.expertise.includes(skill)}
                    onCheckedChange={() => toggleArrayFilter('expertise', skill)}
                  />
                  <Label
                    htmlFor={`expertise-${skill}`}
                    className="text-sm cursor-pointer"
                  >
                    {skill}
                  </Label>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Price Range */}
        <Collapsible
          open={expandedSections.includes('price')}
          onOpenChange={() => toggleSection('price')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
            <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
              <DollarSign className="w-4 h-4" />
              Price Range
            </Label>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-3">
            <div className="px-2">
              <Slider
                value={filters.priceRange}
                onValueChange={(value) => updateFilter('priceRange', value as [number, number])}
                max={500}
                step={10}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>${filters.priceRange[0]}/hr</span>
                <span>${filters.priceRange[1] === 500 ? '500+' : filters.priceRange[1]}/hr</span>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Rating */}
        <Collapsible
          open={expandedSections.includes('rating')}
          onOpenChange={() => toggleSection('rating')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
            <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
              <Star className="w-4 h-4" />
              Minimum Rating
            </Label>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <Button
                  key={rating}
                  variant="ghost"
                  size="sm"
                  onClick={() => updateFilter('rating', rating === filters.rating ? 0 : rating)}
                  className={cn(
                    "p-1 h-8 w-8",
                    rating <= filters.rating ? "text-yellow-500" : "text-muted-foreground"
                  )}
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      rating <= filters.rating && "fill-current"
                    )}
                  />
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {filters.rating > 0 ? `${filters.rating}+ stars` : 'Any rating'}
            </p>
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Experience Years */}
        <Collapsible
          open={expandedSections.includes('experience')}
          onOpenChange={() => toggleSection('experience')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
            <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
              <GraduationCap className="w-4 h-4" />
              Experience
            </Label>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-3">
            <div className="px-2">
              <Slider
                value={filters.experience}
                onValueChange={(value) => updateFilter('experience', value as [number, number])}
                max={20}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{filters.experience[0]} years</span>
                <span>{filters.experience[1] === 20 ? '20+' : filters.experience[1]} years</span>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Availability */}
        <Collapsible
          open={expandedSections.includes('availability')}
          onOpenChange={() => toggleSection('availability')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
            <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
              <Clock className="w-4 h-4" />
              Availability ({filters.availability.length})
            </Label>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {availabilityOptions.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`availability-${option.id}`}
                  checked={filters.availability.includes(option.id)}
                  onCheckedChange={() => toggleArrayFilter('availability', option.id)}
                />
                <Label
                  htmlFor={`availability-${option.id}`}
                  className="text-sm cursor-pointer"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Top Companies */}
        <Collapsible
          open={expandedSections.includes('company')}
          onOpenChange={() => toggleSection('company')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
            <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
              <Users className="w-4 h-4" />
              Top Companies ({filters.company.length})
            </Label>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <div className="flex flex-wrap gap-2">
              {topCompanies.map((company) => (
                <Badge
                  key={company}
                  variant={filters.company.includes(company) ? "default" : "outline"}
                  className={cn(
                    "cursor-pointer transition-colors text-xs",
                    filters.company.includes(company)
                      ? "bg-purple-600 text-white"
                      : "hover:bg-purple-50 dark:hover:bg-purple-950"
                  )}
                  onClick={() => toggleArrayFilter('company', company)}
                >
                  {company}
                </Badge>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* AI-Powered Suggestions */}
        <div className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
              AI Suggestions
            </span>
          </div>
          <p className="text-xs text-purple-700 dark:text-purple-300 mb-2">
            Based on your profile and activity
          </p>
          <div className="flex flex-wrap gap-1">
            <Badge variant="outline" className="text-xs border-purple-300 text-purple-700 dark:text-purple-300 cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900">
              Product Strategy
            </Badge>
            <Badge variant="outline" className="text-xs border-purple-300 text-purple-700 dark:text-purple-300 cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900">
              Startup Experience
            </Badge>
          </div>
        </div>

        {/* Apply Filters Button */}
        <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
          Apply Filters
        </Button>
      </CardContent>
    </Card>
  );
};
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Search, Filter, Users, Loader2, Share2 } from "lucide-react";
import { ProfileAvatar } from "@/components/ui/profile-avatar";
import { EnhancedMentorFiltering } from "@/components/enhanced/EnhancedMentorFiltering";
import { useMentors } from "@/hooks/useMentors";
import { useFounders } from "@/hooks/useFounders";
import { useToast } from "@/hooks/use-toast";

export default function Browse() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { toast } = useToast();
  
  // Fetch real mentors from database
  const { mentors, loading, error } = useMentors({ searchQuery });
  
  // Fetch partners
  const { founders, loading: foundersLoading, error: foundersError } = useFounders({ searchQuery });
  
  // Combine mentors and founders
  const allMembers = [
    ...mentors.map(mentor => ({
      ...mentor,
      availability_status: (mentor as any).availability_status || 'available',
    })),
    ...founders.map(founder => ({
      id: founder.id,
      full_name: founder.name,
      avatar_url: founder.image_url,
      is_partner: true,
      availability_status: 'available', // Founders are always available
      verification_data: {
        job_title: founder.title,
        company: null,
        bio: founder.full_bio || founder.background || '',
        expertise_areas: founder.skills || [],
      },
      skills: founder.skills || [],
      expertise: founder.expertise || '',
      background: founder.background || '',
      quote: founder.quote,
    }))
  ];
  
  const isLoading = loading || foundersLoading;
  const hasError = error || foundersError;
  
  
  const handleMentorClick = (memberId: string) => {
    // Check if it's a founder first
    const founder = founders.find(f => f.id === memberId);
    if (founder) {
      // Convert founder name to URL-friendly format
      const username = founder.name.toLowerCase().replace(/\s+/g, '-');
      navigate(`/mentor/${username}`);
      return;
    }
    
    // Otherwise, it's a mentor
    const mentor = mentors.find(m => m.id === memberId);
    if (mentor) {
      navigate(`/mentor/${mentor.id}`);
    }
  };

  const getShareableProfileUrl = (memberId: string) => {
    // Check if it's a founder first
    const founder = founders.find(f => f.id === memberId);
    if (founder) {
      return `https://getmyselfhelp.com/mentor/${memberId}`;
    }
    
    const mentor = mentors.find(m => m.id === memberId);
    if (mentor) {
      return `https://getmyselfhelp.com/mentor/${mentor.id}`;
    }
    
    return `https://getmyselfhelp.com/campus`;
  };

  const handleShareProfile = async (memberId: string, memberName: string) => {
    const shareableUrl = getShareableProfileUrl(memberId);
    
    try {
      await navigator.clipboard.writeText(shareableUrl);
      toast({
        title: "Profile link copied!",
        description: `${memberName}'s profile link has been copied to your clipboard.`,
      });
    } catch (error) {
      console.error('Failed to copy URL:', error);
      toast({
        title: "Copy failed",
        description: "Unable to copy link to clipboard. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleFiltersChange = (filters: any) => {
    setSearchQuery(filters.search || "");
    
    // Count active filters
    let count = 0;
    if (filters.search) count++;
    if (filters.expertise?.length > 0) count++;
    if (filters.industries?.length > 0) count++;
    if (filters.experience?.[0] > 0 || filters.experience?.[1] < 20) count++;
    if (filters.priceRange?.[0] > 0 || filters.priceRange?.[1] < 500) count++;
    if (filters.rating > 0) count++;
    if (filters.availability?.length > 0) count++;
    if (filters.timezone) count++;
    if (filters.languages?.length > 0) count++;
    if (filters.mentorshipStyle?.length > 0) count++;
    if (filters.company?.length > 0) count++;
    
    setActiveFiltersCount(count);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setActiveFiltersCount(0);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto pt-[calc(var(--header-height)+var(--banner-height)+2rem)]">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-h-screen">
          {/* Filters Sidebar (desktop) */}
          <div className="hidden lg:block w-80 shrink-0">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-card sticky top-8">
              <EnhancedMentorFiltering
                onFiltersChange={handleFiltersChange}
                onClearFilters={handleClearFilters}
                activeFiltersCount={activeFiltersCount}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                FYM Campus
              </h1>
              <p className="text-lg text-white/80">
                Explore our community of mentors and partners
              </p>
            </div>

            {/* Mobile Filters (visible on small screens) */}
            <div className="md:hidden mb-4">
              <Sheet open={showMobileFilters} onOpenChange={setShowMobileFilters}>
                <SheetTrigger asChild>
                  <Button variant="navy-outline" size="sm" className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-4">
                    <EnhancedMentorFiltering
                      onFiltersChange={handleFiltersChange}
                      onClearFilters={handleClearFilters}
                      activeFiltersCount={activeFiltersCount}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <Button
                variant="hero"
              >
                Browse Community
              </Button>
              <Button
                variant="navy-outline"
                className="flex items-center gap-2"
                onClick={() => navigate('/circles')}
              >
                Explore Services
              </Button>
            </div>

            {/* Search Bar */}
            <div className="relative mb-8">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search by name, expertise, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-base bg-muted border-border rounded-xl"
              />
              <Button variant="hero" size="lg" className="absolute right-2 top-1/2 transform -translate-y-1/2">
                Search
              </Button>
            </div>

            {/* Main Content Area */}
              <div>
                {isLoading ? (
                  <div className="text-center py-16">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-gmh-amber" />
                    <p className="text-muted-foreground">Loading community members...</p>
                  </div>
                ) : hasError ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Filter className="w-12 h-12 text-red-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gmh-slate mb-4">Error loading community members</h3>
                    <p className="text-muted-foreground mb-8">{hasError}</p>
                  </div>
                ) : allMembers.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 bg-gradient-to-r from-gmh-amber to-gmh-amber-dark rounded-full flex items-center justify-center mx-auto mb-6">
                      <Users className="w-12 h-12 text-white" />
                    </div>
                    
                    <h3 className="text-2xl font-semibold text-gmh-slate mb-4">
                      🚀 Community Is Growing!
                    </h3>
                    
                    <p className="text-muted-foreground mb-6 max-w-lg mx-auto leading-relaxed">
                      Our mentor community is expanding rapidly! We&apos;re currently onboarding world-class mentors from top companies like Google, Microsoft, Tesla, and Stripe.
                    </p>

                    <div className="bg-muted-light rounded-lg p-6 mb-8 max-w-md mx-auto">
                      <h4 className="font-semibold text-gmh-slate mb-3">What&apos;s Coming Soon:</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-gmh-amber rounded-full"></div>
                          <span>100+ verified industry mentors</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-gmh-amber rounded-full"></div>
                          <span>Founding members with 2+ exits</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-gmh-amber rounded-full"></div>
                          <span>AI-powered smart matching</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button variant="hero" onClick={() => navigate("/circles")} className="flex items-center gap-2">
                        Explore Services
                      </Button>
                      <Button variant="navy-outline" onClick={() => navigate("/become-mentor")}>
                        Become a Mentor
                      </Button>
                    </div>

                    <p className="text-sm text-muted-foreground mt-6">
                      Want early access? <span className="text-gmh-amber font-medium">Join our partners program</span> for exclusive mentorship opportunities.
                    </p>
                  </div>
                ) : (
                  <div>
                    {/* Show count of members */}
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-muted-foreground">
                        Found {allMembers.length} community member{allMembers.length !== 1 ? 's' : ''} 
                        ({mentors.length} mentor{mentors.length !== 1 ? 's' : ''}, {founders.length} partner{founders.length !== 1 ? 's' : ''})
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {allMembers.map((member) => (
                          <div
                            key={member.id} 
                            className="relative bg-white border border-border rounded-2xl shadow-card hover:shadow-elegant transition-all duration-300 cursor-pointer hover:scale-[1.01] overflow-hidden"
                            onClick={() => handleMentorClick(member.id)}
                          >
                            {/* Card content */}
                            <div className="p-5 relative">
                              {/* Avatar - Compact with Founding Badge */}
                              <div className="flex justify-center mb-4">
                                <div className="relative">
                                  <ProfileAvatar 
                                    avatarUrl={member.avatar_url}
                                    fullName={member.full_name}
                                    size="lg"
                                    className="w-24 h-24 shadow-lg"
                                    fallbackClassName="bg-gradient-gold text-white font-bold text-2xl"
                                  />
                                </div>
                              </div>
                              
                              {/* Name */}
                              <h3 className="text-xl font-semibold text-gmh-slate text-center mb-1 leading-tight">
                                {member.full_name}
                              </h3>
                              
                              {/* Title/Role */}
                              <p className="text-gmh-amber text-center font-medium text-sm mb-1 line-clamp-1">
                                {member.verification_data?.job_title || (member.is_partner ? "Partner" : "Professional Mentor")}
                              </p>

                              {/* Company */}
                              {member.verification_data?.company && (
                                <p className="text-muted-foreground text-center text-xs mb-3">
                                  {member.verification_data.company}
                                </p>
                              )}
                              
                              {/* Quote or bio snippet */}
                              {(member as any).quote && (
                                <p className="text-xs text-muted-foreground text-center mb-3 italic line-clamp-2">
                                  "{(member as any).quote}"
                                </p>
                              )}
                              
                              {/* Expertise Tags - Compact */}
                              {member.verification_data?.expertise_areas && member.verification_data.expertise_areas.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 justify-center mb-3">
                                  {member.verification_data.expertise_areas.slice(0, 2).map((skill, index) => (
                                    <span key={index} className="px-2 py-1 bg-gmh-amber/15 text-gmh-slate text-[10px] font-medium rounded-full">
                                      {skill}
                                    </span>
                                  ))}
                                  {member.verification_data.expertise_areas.length > 2 && (
                                    <span className="px-2 py-1 bg-muted text-muted-foreground text-[10px] rounded-full">
                                      +{member.verification_data.expertise_areas.length - 2}
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* Status Row */}
                              <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <span className={`w-2 h-2 rounded-full ${
                                    member.availability_status === 'available' ? 'bg-green-500' : 
                                    member.availability_status === 'limited' ? 'bg-yellow-500' : 'bg-gray-400'
                                  }`}></span>
                                  {member.availability_status === 'available' ? 'Available' : 
                                   member.availability_status === 'limited' ? 'Limited' : 'Available'}
                                </span>
                              </div>
                            
                            {/* Action Buttons */}
                            <div className="flex flex-col gap-2 mt-6">
                              <button 
                                className="w-full px-4 py-3 bg-gmh-slate hover:bg-gmh-slate-light text-white rounded-full font-bold text-sm transition-all shadow-elegant"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Convert name to URL-friendly format and navigate to website
                                  const username = member.full_name.toLowerCase().replace(/\s+/g, '-');
                                  navigate(`/website/${username}`);
                                }}
                              >
                                VIEW WEBSITE
                              </button>
                              <div className="flex gap-2">
                                <button 
                                  className="flex-1 px-4 py-3 bg-muted hover:bg-border text-gmh-slate rounded-full font-bold text-sm transition-all border border-border"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMentorClick(member.id);
                                  }}
                                >
                                  VIEW PROFILE
                                </button>
                                <button 
                                  className="px-4 py-3 bg-muted hover:bg-border text-gmh-slate rounded-full transition-all border border-border"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleShareProfile(member.id, member.full_name);
                                  }}
                                  title="Copy profile link"
                                >
                                  <Share2 className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}

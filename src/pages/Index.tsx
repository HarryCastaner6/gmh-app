
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/navigation/Header";
import { PrimaryHeroSection } from "@/components/sections/PrimaryHeroSection";
import { CirclesGrowthSection } from "@/components/sections/CirclesGrowthSection";
import { CirclesHowItWorksSection } from "@/components/sections/CirclesHowItWorksSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { PlatformSection } from "@/components/sections/PlatformSection";
import { WhatIsFymSection } from "@/components/sections/WhatIsFymSection";
import { WhyChooseFymSection } from "@/components/sections/WhyChooseFymSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { WhoItsForSection } from "@/components/sections/WhoItsForSection";
import { AcademiesSection } from "@/components/sections/AcademiesSection";
import { IAMMapSection } from "@/components/sections/IAMMapSection";
import { RoadmapSection } from "@/components/sections/RoadmapSection";
import { FoundingMembersSection } from "@/components/sections/FoundingMembersSection";
import { AlphaRegistrationSection } from "@/components/sections/AlphaRegistrationSection";
import { LuminaSection } from "@/components/sections/LuminaSection";
import { SustainabilitySection } from "@/components/sections/SustainabilitySection";
import { FooterSection } from "@/components/sections/FooterSection";

import { AffiliateTrackingScript } from "@/components/affiliate/AffiliateTrackingScript";
import { FeedbackWidget } from "@/components/feedback/FeedbackWidget";
// Auto feedback will be integrated post-launch
// import { AutoFeedbackCollector } from "@/components/feedback/AutoFeedbackCollector";
import { AlphaBanner } from "@/components/sections/AlphaBanner";
import { RSVPReminder } from "@/components/system/RSVPReminder";


const Index = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const referralCode = searchParams.get('ref');

  // Redirect logged-in users based on onboarding status
  useEffect(() => {
    if (!authLoading && !profileLoading && user && profile) {
      // Check if onboarding is completed
      if (!profile.has_completed_onboarding) {
        // Route to appropriate onboarding based on actual mentor status
        // Only confirmed mentors (is_mentor=true) go to mentor onboarding
        if (profile.is_mentor) {
          navigate('/onboarding/mentor', { replace: true });
        } else {
          navigate('/onboarding/finder', { replace: true });
        }
      } else {
        navigate('/academy', { replace: true });
      }
    }
  }, [user, authLoading, profileLoading, profile, navigate]);

  // Check for Supabase recovery redirect IMMEDIATELY
  useEffect(() => {
    const currentUrl = window.location.href;
    console.log('Index page loaded with URL:', currentUrl);
    
    // Check URL search parameters for recovery
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const type = urlParams.get('type');
    
    console.log('URL parameters:', { token: !!token, type });
    
    if (type === 'recovery' && token) {
      console.log('Recovery detected, redirecting immediately');
      setIsRedirecting(true);
      // Use replace to avoid back button issues
      window.location.replace('/reset-password' + window.location.search);
      return;
    }
    
    // Check hash parameters for recovery  
    const hashIndex = currentUrl.indexOf('#');
    if (hashIndex !== -1) {
      const hashParams = new URLSearchParams(currentUrl.substring(hashIndex + 1));
      const hashType = hashParams.get('type');
      const accessToken = hashParams.get('access_token');
      
      console.log('Hash parameters:', { type: hashType, hasAccessToken: !!accessToken });
      
      if (hashType === 'recovery' && accessToken) {
        console.log('Hash recovery detected, redirecting immediately');
        setIsRedirecting(true);
        window.location.replace('/reset-password' + currentUrl.substring(hashIndex));
        return;
      }
    }
    
    console.log('No recovery redirect needed');
  }, []);

  // Show loading while redirecting or checking auth/profile
  if (isRedirecting || authLoading || profileLoading || (!authLoading && !profileLoading && user)) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            {isRedirecting ? 'Redirecting to password reset...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* COMING SOON PAGE IS COMPLETELY REMOVED - THIS IS THE MAIN INDEX PAGE */}
      <AffiliateTrackingScript />
      
      <Header />
      
      <main className="pt-32 md:pt-36">
        <PrimaryHeroSection />
        <CirclesGrowthSection />
        <CirclesHowItWorksSection />
        <HeroSection />
        <PlatformSection />
        <AlphaRegistrationSection />
        <WhatIsFymSection />
        <WhyChooseFymSection />
        <WhoItsForSection />
        <AcademiesSection />
        <IAMMapSection />
        <LuminaSection />
        <SustainabilitySection />
      </main>
      <FooterSection />
      
      <FeedbackWidget />
      <RSVPReminder />
    </div>
  );
};

export default Index;

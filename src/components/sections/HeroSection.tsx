import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Circle } from "lucide-react";
import mentorsHeroBg from "@/assets/mentors-hero-bg.png";
import finderLogo from "@/assets/finder-logo.png";
import mentorLogo from "@/assets/mentor-logo.png";

export const HeroSection = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const referralCode = searchParams.get('ref');
  const alphaLaunchUrl = referralCode ? `/events/alpha-launch?ref=${referralCode}` : '/events/alpha-launch';

  const handleFinderClick = () => {
    navigate("/for-finders");
  };

  const handleMentorClick = () => {
    navigate("/for-mentors");
  };

  const handleStartFinder = () => {
    navigate(alphaLaunchUrl);
  };

  const handleFinderBenefits = () => {
    navigate(referralCode ? `/for-finders?ref=${referralCode}` : "/for-finders");
  };

  const handleBecomeMentor = () => {
    navigate(alphaLaunchUrl);
  };

  const handleMentorBenefits = () => {
    navigate(referralCode ? `/for-mentors?ref=${referralCode}` : "/for-mentors");
  };

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Split Layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Panel - Finder Path */}
        <div className="w-full md:w-1/2 relative min-h-[50vh] md:min-h-full">
          {/* Background with overlay */}
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: 'url("/lovable-uploads/finders-hero-new.jpeg")',
              backgroundSize: 'cover',
              backgroundPosition: 'center center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          <div className="absolute inset-0 bg-black/20" />
          
          {/* Content */}
          <div className="relative z-10 h-full flex flex-col justify-center px-4 sm:px-8 lg:px-12 xl:px-16 py-8 md:py-12 pt-24 md:pt-28">
            {/* Section Label */}
            <div className="absolute top-12 md:top-16 left-4 sm:left-8 lg:left-12 xl:left-16">
              <button 
                onClick={handleFinderClick}
                className="text-white text-sm md:text-base uppercase tracking-widest font-bold bg-black/30 hover:bg-black/50 px-4 py-2 h-10 rounded-lg inline-flex items-center gap-2 transition-all duration-200 transform hover:scale-105 cursor-pointer"
              >
                For Finders
              </button>
            </div>

            {/* Finder Logo */}
            <img src={finderLogo} alt="Finder compass logo" className="w-20 h-20 sm:w-24 sm:h-24 mb-4 object-contain" />

            {/* Main Headline */}
            <h1 className="text-white text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-4 md:mb-6 leading-tight">
              Get Myself Help. Find Your <span className="text-gmh-sky-light">Self</span>.
            </h1>

            {/* Description */}
            <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 md:mb-8 max-w-md leading-relaxed">
              Join our transformative social community where wisdom seekers connect with experienced guides. Step into a personalized journey powered by Conscious AI Matching—where alignment isn't about résumés, it's about resonance.
            </p>
            
            <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 md:mb-8 max-w-md leading-relaxed">
              Our vibrant community platform connects you with mentors, services, products, and tools that match your values, vision, and soul's growth path—creating meaningful relationships that feel both practical and deeply aligned.
            </p>

            {/* Features */}
            <div className="space-y-3 md:space-y-4 mb-6 md:mb-8">
              <div className="flex items-start space-x-3">
                  <Circle className="w-2 h-2 mt-2 fill-white text-white flex-shrink-0" />
                <span className="text-white/90 text-sm sm:text-base">Create your private Finder profile now - upgrade to Mentor anytime.</span>
              </div>
              <div className="flex items-start space-x-3">
                  <Circle className="w-2 h-2 mt-2 fill-white text-white flex-shrink-0" />
                <span className="text-white/90 text-sm sm:text-base">No credit card needed. Freemium access to browse mentors and resources.</span>
              </div>
              <div className="flex items-start space-x-3">
                <Circle className="w-2 h-2 mt-2 fill-white text-white flex-shrink-0" />
                <span className="text-white/90 text-sm sm:text-base">Meet Scout, your Conscious AI guide - learning, growing, and evolving with you every step of the way.</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-3 mb-6 md:mb-8">
              <Button 
                onClick={handleStartFinder}
                className="bg-gmh-amber-custom hover:bg-gmh-amber-dark text-black px-6 py-2.5 md:px-8 md:py-3 text-base md:text-lg font-semibold rounded-lg w-full max-w-xs"
              >
                Pre-Register for Launch
              </Button>
              <Button 
                onClick={handleFinderBenefits}
                variant="outline"
                className="border-2 border-white/30 bg-transparent text-white hover:bg-white hover:text-dark-gold px-6 py-2.5 md:px-8 md:py-3 text-base md:text-lg font-semibold rounded-lg backdrop-blur-sm w-full max-w-xs"
              >
                Explore Finder Benefits
              </Button>
            </div>

            {/* Footer */}
            <p className="text-white/70 text-sm">
              Conscious AI designed to respect privacy, confidentiality, and data ownership.
            </p>
          </div>
        </div>

        {/* Right Panel - Mentor Path */}
        <div className="w-full md:w-1/2 relative min-h-[50vh] md:min-h-full">
          {/* Background with overlay */}
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${mentorsHeroBg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div className="absolute inset-0 bg-black/20" />
          
          {/* Content */}
          <div className="relative z-10 h-full flex flex-col justify-center px-4 sm:px-8 lg:px-12 xl:px-16 py-8 md:py-12 pt-24 md:pt-28">
            {/* Section Label */}
            <div className="absolute top-12 md:top-16 left-4 sm:left-8 lg:left-12 xl:left-16">
              <button 
                onClick={handleMentorClick}
                className="text-white text-sm md:text-base uppercase tracking-widest font-bold bg-black/30 hover:bg-black/50 px-4 py-2 h-10 rounded-lg inline-flex items-center gap-2 transition-all duration-200 transform hover:scale-105 cursor-pointer"
              >
                For Mentors
              </button>
            </div>

            {/* Mentor Logo */}
            <img src={mentorLogo} alt="Mentor lighthouse logo" className="w-20 h-20 sm:w-24 sm:h-24 mb-4 object-contain" />

            {/* Main Headline */}
            <h1 className="text-white text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-4 md:mb-6 leading-tight">
              Lead with Wisdom.<br />
              <span className="text-gmh-amber">Thrive</span> with GMH.
            </h1>

            {/* Description */}
            <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 md:mb-8 max-w-md leading-relaxed">
              Step into your calling as a Mentor, Coach, or Healer in the world's first Conscious AI Matching Community Platform.
            </p>
            
            <p className="text-white/90 text-sm sm:text-base lg:text-lg mb-6 md:mb-8 max-w-md leading-relaxed">
              Forget big marketplaces, this is mentorship, reimagined within a vibrant social community. This is where values meet vision, relationships flourish, and wisdom creates wealth.
            </p>

            {/* Features */}
            <div className="space-y-3 md:space-y-4 mb-6 md:mb-8">
              <div className="flex items-start space-x-3">
                  <Circle className="w-2 h-2 mt-2 fill-white text-white flex-shrink-0" />
                <span className="text-white/90 text-sm sm:text-base">Show up as a thought leader with your verified public Mentor profile - gain visibility, credibility, and placement in front of aligned Finders.</span>
              </div>
              <div className="flex items-start space-x-3">
                  <Circle className="w-2 h-2 mt-2 fill-white text-white flex-shrink-0" />
                <span className="text-white/90 text-sm sm:text-base">Monetize with integrity through private sessions, group courses, and transformational events - on a platform built for conscious exchange.</span>
              </div>
              <div className="flex items-start space-x-3">
                <Circle className="w-2 h-2 mt-2 fill-white text-white flex-shrink-0" />
                <span className="text-white/90 text-sm sm:text-base">Grow with community rewards, early adopters earn affiliate rewards and revenue share as the movement expands.</span>
              </div>
            </div>

            {/* Additional Message */}
            <div className="mb-6 md:mb-8">
              <p className="text-white/90 text-sm sm:text-base lg:text-lg leading-relaxed">
                Your expertise is needed. Your voice matters.<br />
                Thrive with Get Myself Help.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-3 mb-6 md:mb-8">
              <Button 
                onClick={handleBecomeMentor}
                className="bg-gmh-slate hover:bg-gmh-slate-dark text-white px-6 py-2.5 md:px-8 md:py-3 text-base md:text-lg font-semibold rounded-lg w-full max-w-xs"
              >
                Pre-Register for Launch
              </Button>
              <Button 
                onClick={handleMentorBenefits}
                variant="outline"
                className="border-2 border-white/30 bg-transparent text-white hover:bg-white hover:text-gmh-slate px-6 py-2.5 md:px-8 md:py-3 text-base md:text-lg font-semibold rounded-lg backdrop-blur-sm w-full max-w-xs"
              >
                Explore Mentor Benefits
              </Button>
            </div>

            {/* Footer */}
            <p className="text-white/70 text-sm">
              You own your data. Ethical messaging and verification built in.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
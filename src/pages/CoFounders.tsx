import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Star, Users, Award, Heart, CheckCircle } from "lucide-react";

const CoFounders = () => {
  const navigate = useNavigate();
  const coFounders = [
    {
      name: "Sophia T. Erik",
      shortTitle: "CEO",
      fullRole: "Founder & Chief Evolution Officer",
      profileSlug: "/mentor/sophia-erik",
      bio: "Visionary founder and driving force behind Get Myself Help, leading the company as Chief Evolution Officer and CEO. With a background spanning branding, psychology, and entrepreneurship, she has dedicated her career to building ethical technologies that unlock human potential and empower communities worldwide.",
      image: "/lovable-uploads/sophia-cofounder.jpg",
      quote: "To evolve how the world learns, connects, and grows, one mentorship at a time.",
      skills: ["Visionary Leadership", "Ethical Technology", "Community Empowerment", "Conscious Design"],
      isFounder: true,
    },
    {
      name: "Abel Prieto",
      shortTitle: "CIO", 
      fullRole: "Co-Founder & Chief Impact Officer",
      profileSlug: "/mentor/abel-prieto",
      bio: "Global leader dedicated to humanizing technology and creating lasting impact for humanity. Abel brings extensive experience in ethical technology development and strategic innovation to drive FYM's mission of conscious mentorship.",
      image: "/lovable-uploads/abel-cofounder.jpg", 
      quote: "Creating lasting impact through humanized technology and conscious innovation.",
      skills: ["Technology Leadership", "Ethical Innovation", "Global Strategy", "Impact Creation"],
      isFounder: false,
    },
    {
      name: "Lori Daniel Falk",
      shortTitle: "CCO",
      fullRole: "Co-Founder & Chief Consciousness Officer",
      profileSlug: "/mentor/lori-daniel-falk",
      bio: "Leading expert in conscious leadership and human development. Lori brings deep wisdom in consciousness and mindfulness to help transform how we approach mentorship and personal growth.",
      image: "/lovable-uploads/lori-daniel-falk.jpg",
      quote: "Transforming mentorship through conscious leadership and mindful innovation.",
      skills: ["Conscious Leadership", "Human Development", "Mindfulness", "Personal Growth"],
      isFounder: false,
    },
    {
      name: "Harry Castaner",
      shortTitle: "CPO",
      fullRole: "Co-Founder & Chief Product Officer",
      profileSlug: "/mentor/harry-castaner",
      bio: "Product visionary focused on creating intuitive experiences that connect mentors and mentees. Passionate about building technology that enhances human relationships and facilitates meaningful connections.",
      image: "/lovable-uploads/harry-cofounder.jpg",
      quote: "Building technology that enhances human relationships and meaningful connections.",
      skills: ["Product Strategy", "User Experience", "Technology Innovation", "Human-Centered Design"],
      isFounder: false,
    }
  ];

  const advisor = {
    name: "J. John Combs III, J.D.",
    shortTitle: "Advisor", 
    fullRole: "Advisory Board Member",
    profileSlug: "/mentor/j.-john-combs-iii,-j.d.",
    bio: "Seasoned executive, attorney, and entrepreneur with 30+ years of experience in corporate governance, clean-tech, and business law. Currently serves as Chairman & CEO of Strategic Environmental & Energy Resources (SEER).",
    image: "/lovable-uploads/john-combs.jpg",
    quote: "Guiding Get Myself Help in scaling, compliance, and long-term growth through strategic leadership.",
    skills: ["Corporate Governance", "Business Law", "Clean Technology", "Strategic Planning"]
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-hero text-white">
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center mb-6">
              <h1 className="text-5xl font-bold">Leadership Team</h1>
            </div>
            <p className="text-xl max-w-3xl mx-auto opacity-90">
              Meet the visionary leadership team behind Get Myself Help and their advisory board
            </p>
          </div>
        </section>

        {/* Leadership Team Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Leadership Team</h2>
            <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {coFounders.map((member, index) => (
                <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow animate-fade-in cursor-pointer" onClick={() => navigate(member.profileSlug)}>
                  <div className="w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center overflow-hidden shadow-lg bg-muted">
                    {member.image && member.image !== "/placeholder.svg" ? (
                      <img 
                        src={member.image} 
                        alt={member.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="text-white font-bold text-3xl">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                  </div>
                  
                  {/* Co-Founder / Founder Badge */}
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <span className="bg-gradient-to-r from-gmh-slate to-gmh-slate/80 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm inline-flex items-center gap-1.5">
                      <Crown className="w-3 h-3" />
                      {member.isFounder ? 'Founder' : 'Co-Founder'}
                    </span>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gmh-slate mb-1">{member.name}</h3>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <span className="text-gmh-slate font-bold text-sm">{member.shortTitle}</span>
                    </div>
                    <div className="text-gmh-amber font-medium text-sm">{member.fullRole}</div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-4 leading-relaxed">{member.bio}</div>
                  
                  <div className="bg-gradient-to-r from-muted to-muted-light p-4 rounded-lg mb-4">
                    <p className="text-sm italic text-foreground/70 font-medium">"{member.quote}"</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 justify-center">
                    {member.skills.map((skill, skillIndex) => (
                      <Badge key={skillIndex} variant="outline" className="text-xs border-gmh-amber text-gmh-slate">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Advisory Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">Advisory Board</h2>
            <div className="max-w-md mx-auto">
              <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(advisor.profileSlug)}>
                <div className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden shadow-lg bg-muted">
                  {advisor.image && advisor.image !== "/placeholder.svg" ? (
                    <img 
                      src={advisor.image} 
                      alt={advisor.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <div className="text-white font-bold text-xl">
                      {advisor.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                    Advisory Board
                  </span>
                </div>
                
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gmh-slate mb-1">{advisor.name}</h3>
                  <div className="text-gmh-amber font-medium text-sm">{advisor.fullRole}</div>
                </div>
                
                <div className="text-sm text-muted-foreground mb-4 leading-relaxed">{advisor.bio}</div>
                
                <div className="bg-gradient-to-r from-muted to-background p-4 rounded-lg mb-4">
                  <p className="text-sm italic text-foreground/70 font-medium">"{advisor.quote}"</p>
                </div>
                
                <div className="flex flex-wrap gap-2 justify-center">
                  {advisor.skills.map((skill, skillIndex) => (
                    <Badge key={skillIndex} variant="outline" className="text-xs border-gmh-amber text-gmh-slate">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default CoFounders;

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Play,
  Linkedin,
  Instagram,
  Facebook,
  Globe,
  Users,
  Twitter
} from 'lucide-react';
import { useMentorProfile } from '@/hooks/useMentorProfile';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ProfileAvatar } from '@/components/ui/profile-avatar';

interface Circle {
  id: string;
  name: string;
  topic: string;
  description?: string;
  price_cents: number;
  current_members: number;
  max_members: number;
  status: string;
  image_url?: string;
  cover_image_url?: string;
}

export const MentorWebsitePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { profile, loading, error } = useMentorProfile(username || '');
  const [isConnecting, setIsConnecting] = useState(false);
  const [hasConnected, setHasConnected] = useState(false);
  const [mentorCircles, setMentorCircles] = useState<Circle[]>([]);

  useEffect(() => {
    if (user && profile) {
      checkExistingConnection();
    }
  }, [user, profile]);

  useEffect(() => {
    if (profile?.id) {
      fetchMentorCircles();
    }
  }, [profile?.id]);

  const fetchMentorCircles = async () => {
    if (!profile?.id) return;
    try {
      const { data, error } = await supabase
        .from('circles')
        .select('id, name, topic, description, price_cents, current_members, max_members, status, image_url, cover_image_url')
        .eq('guide_id', profile.id)
        .eq('is_active', true)
        .limit(6);
      
      if (!error && data) {
        setMentorCircles(data);
      }
    } catch (err) {
      console.error('Error fetching circles:', err);
    }
  };

  const checkExistingConnection = async () => {
    if (!user || !profile) return;
    try {
      const { data } = await supabase
        .from('mentor_matches')
        .select('id')
        .eq('finder_id', user.id)
        .eq('mentor_id', profile.id)
        .eq('status', 'active')
        .maybeSingle();
      if (data) setHasConnected(true);
    } catch {
      console.log('No existing connection');
    }
  };

  const handleConnect = async () => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please log in to connect with mentors',
        variant: 'destructive',
      });
      return;
    }
    if (!profile) return;

    setIsConnecting(true);
    try {
      const { error } = await supabase
        .from('mentor_matches')
        .insert({ finder_id: user.id, mentor_id: profile.id, status: 'pending' });
      if (error) throw error;

      toast({
        title: 'Connection Request Sent!',
        description: `Your request has been sent to ${profile.full_name}.`,
      });
      setHasConnected(true);
    } catch (error) {
      console.error('Error connecting:', error);
      toast({
        title: 'Connection Failed',
        description: 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F1]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto mb-4" />
          <p className="text-muted-foreground">Loading mentor profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F1]">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-12 h-12 text-destructive/50" />
          </div>
          <h1 className="text-2xl font-bold text-gmh-slate mb-4">Mentor Not Found</h1>
          <p className="text-muted-foreground mb-6">
            {error || "This mentor profile doesn't exist."}
          </p>
          <Button variant="hero" onClick={() => navigate('/campus')}>
            Browse Other Mentors
          </Button>
        </div>
      </div>
    );
  }

  // Extract verification data with defaults
  const v = profile.verification_data || {};
  const expertiseAreas = v.expertise_areas || ['Leadership', 'Communication', 'Personal Growth'];
  const mentorshipApproach = v.mentorship_approach || 'A grounded, thoughtful mentorship experience focused on clarity, empowerment, and strategic action. Together we explore what is holding you back, strengthen your internal alignment, and equip you with practical tools you can apply immediately.';
  const whyMentor = v.why_mentor || `I help purpose-driven leaders gain clarity, confidence, and direction.`;

  // Framework pillars for the signature framework section
  const frameworkPillars = [
    {
      title: 'CLARITY',
      description: 'Understanding what drives you, what blocks you, and what strengthens your internal alignment.',
      image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=400&h=300&fit=crop'
    },
    {
      title: 'COMMUNICATION',
      description: 'Building relational intelligence and learning to communicate with precision and influence.',
      image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=400&h=300&fit=crop'
    },
    {
      title: 'EXECUTION',
      description: 'Making confident decisions, taking aligned action, and creating sustainable leadership habits.',
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=300&fit=crop'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F6F1]">
      {/* ===== HERO SECTION ===== */}
      <section className="relative">
        <div className="flex flex-col lg:flex-row min-h-[600px]">
          {/* Left Side - Content */}
          <div className="flex-1 flex flex-col justify-center px-8 lg:px-16 py-12 lg:py-20 bg-[#F8F6F1]">
            {/* Name - Serif font, gold color, small caps style */}
            <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-gmh-amber mb-6 tracking-wide" style={{ fontVariant: 'small-caps' }}>
              {profile.full_name}
            </h1>
            
            {/* Tagline - Bold uppercase */}
            <p className="text-gmh-slate font-bold uppercase tracking-wider text-base md:text-lg mb-4 max-w-lg">
              {whyMentor}
            </p>
            
            {/* Bio */}
            <p className="text-gmh-slate/80 text-base md:text-lg leading-relaxed mb-8 max-w-lg">
              {profile.bio || `I guide executives, founders, and rising leaders through emotional clarity, communication alignment, and high-performance decision making.`}
            </p>
            
            {/* CTAs - Rounded pill buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button 
                onClick={handleConnect}
                disabled={isConnecting || hasConnected}
                className="bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold px-8 py-6 rounded-full text-base"
              >
                Book A Session
              </Button>
              <Button 
                onClick={() => navigate(`/mentor/${username}`)}
                className="bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold px-8 py-6 rounded-full text-base border-0"
              >
                Visit My Full GetMyselfHelp Profile
              </Button>
            </div>
            
            {/* Video Thumbnail Placeholder */}
            <div className="relative w-72 h-44 bg-gradient-to-br from-sky-400 to-blue-500 rounded-xl overflow-hidden mb-6 cursor-pointer group shadow-lg">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                  <Play className="w-7 h-7 text-gmh-slate ml-1" fill="currentColor" />
                </div>
              </div>
            </div>
            
            {/* Testimonial */}
            <p className="text-gmh-slate/70 italic text-sm mb-6">
              Clients: "{profile.full_name} helped me transform my leadership under pressure."
            </p>
            
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {v.linkedin_url && (
                <a href={v.linkedin_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white hover:bg-gmh-slate/80 transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {v.instagram_url && (
                <a href={v.instagram_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white hover:bg-gmh-slate/80 transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {v.facebook_url && (
                <a href={v.facebook_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white hover:bg-gmh-slate/80 transition-colors">
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {v.twitter_url && (
                <a href={v.twitter_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white hover:bg-gmh-slate/80 transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
              )}
              {/* YouTube play button icon */}
              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-red-700 transition-colors">
                <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
              </div>
              {!v.linkedin_url && !v.instagram_url && !v.facebook_url && !v.twitter_url && (
                <>
                  <div className="w-10 h-10 bg-gmh-slate/50 rounded-full flex items-center justify-center text-white">
                    <Linkedin className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 bg-gmh-slate/50 rounded-full flex items-center justify-center text-white">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 bg-gmh-slate/50 rounded-full flex items-center justify-center text-white">
                    <Facebook className="w-5 h-5" />
                  </div>
                </>
              )}
            </div>
          </div>
          
          {/* Right Side - Image (Grayscale) */}
          <div className="flex-1 relative min-h-[400px] lg:min-h-0">
            {profile.avatar_url ? (
              <img 
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-full h-full object-cover grayscale"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
                <ProfileAvatar 
                  fullName={profile.full_name}
                  size="xl"
                  className="w-48 h-48"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== MY WORK AND ONLINE PRESENCE ===== */}
      <section className="py-20 px-8 bg-[#F8F6F1]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display font-black text-3xl md:text-4xl text-gmh-slate mb-2 tracking-wide" style={{ fontVariant: 'small-caps' }}>
            My Work and Online Presence
          </h2>
          <p className="text-gmh-slate uppercase tracking-[0.3em] text-xs mb-10 font-semibold">FEATURED</p>
          
          <div className="flex flex-col gap-4 max-w-sm mx-auto">
            {profile.approved_website_url && (
              <a 
                href={profile.approved_website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold py-4 px-8 rounded-full text-center transition-all"
              >
                Visit My Website
              </a>
            )}
            {v.linkedin_url && (
              <a 
                href={v.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold py-4 px-8 rounded-full text-center transition-all"
              >
                Connect on LinkedIn
              </a>
            )}
            {/* Placeholder buttons */}
            <div className="bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold py-4 px-8 rounded-full text-center transition-all cursor-pointer">
              Join My Community
            </div>
            <div className="bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold py-4 px-8 rounded-full text-center transition-all cursor-pointer">
              View My Programs
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHAT I DO AND WHO I HELP ===== */}
      <section className="relative">
        <div className="flex flex-col lg:flex-row">
          {/* Left Side - Content */}
          <div className="flex-1 px-8 lg:px-16 py-16 bg-[#F8F6F1]">
            <h2 className="font-display font-black text-3xl md:text-4xl text-gmh-slate mb-10 tracking-wide" style={{ fontVariant: 'small-caps' }}>
              What I Do and Who I Help
            </h2>
            
            <div className="space-y-8 max-w-lg">
              <div>
                <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">ABOUT ME</h3>
                <p className="text-gmh-slate/80 leading-relaxed">
                  {profile.bio || mentorshipApproach}
                </p>
              </div>
              
              <div>
                <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">MY AREAS OF EXPERTISE</h3>
                <p className="text-gmh-slate/80 leading-relaxed">
                  {expertiseAreas.join(' - ')}
                </p>
              </div>
              
              <div>
                <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">WHO I WORK WITH</h3>
                <p className="text-gmh-slate/80 leading-relaxed">
                  Executives, founders, and rising leaders who want to navigate challenges with confidence, improve relational intelligence, and elevate the way they lead themselves and others.
                </p>
              </div>
              
              <div>
                <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">WHAT YOU CAN EXPECT WORKING WITH ME</h3>
                <p className="text-gmh-slate/80 leading-relaxed">
                  {mentorshipApproach}
                </p>
              </div>
            </div>
          </div>
          
          {/* Right Side - Image (Color) */}
          <div className="flex-1 relative min-h-[500px]">
            {profile.avatar_url ? (
              <img 
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-400" />
            )}
          </div>
        </div>
      </section>

      {/* ===== HOW YOU CAN WORK WITH ME ===== */}
      <section className="py-20 px-8 text-center bg-[#F8F6F1]">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-black text-3xl md:text-4xl text-gmh-slate mb-14 tracking-wide" style={{ fontVariant: 'small-caps' }}>
            How You Can Work With Me
          </h2>
          
          <div className="space-y-12 mb-14">
            <div>
              <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">ONE TO ONE MENTORSHIP</h3>
              <p className="text-gmh-slate/80 max-w-xl mx-auto">
                Deep, personalized sessions for leaders who want clarity, alignment, and forward momentum.
              </p>
            </div>
            
            <div>
              <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">LEADERSHIP PROGRAMS</h3>
              <p className="text-gmh-slate/80 max-w-xl mx-auto">
                Structured learning pathways to strengthen communication, decision making, and emotional mastery.
              </p>
            </div>
            
            <div>
              <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">WORKSHOPS AND EVENTS</h3>
              <p className="text-gmh-slate/80 max-w-xl mx-auto">
                Interactive and experiential sessions for organizations, teams, and professional groups.
              </p>
            </div>
          </div>
          
          <div className="mb-12">
            <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">WHAT YOU CAN EXPECT WORKING WITH ME</h3>
            <p className="text-gmh-slate/80 max-w-2xl mx-auto">
              {mentorshipApproach}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button 
              onClick={handleConnect}
              disabled={isConnecting || hasConnected}
              className="bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold px-8 py-6 rounded-full text-base"
            >
              Book A Session
            </Button>
            <Button 
              onClick={() => navigate(`/mentor/${username}`)}
              className="bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold px-8 py-6 rounded-full text-base border-0"
            >
              Visit My Full GetMyselfHelp Profile
            </Button>
          </div>
        </div>
      </section>

      {/* ===== MY SIGNATURE FRAMEWORK ===== */}
      <section className="py-20 px-8 bg-[#F8F6F1]">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display font-black text-3xl md:text-4xl text-gmh-slate text-center mb-6 tracking-wide" style={{ fontVariant: 'small-caps' }}>
            My Signature Framework for High Performance Leadership
          </h2>
          <p className="text-gmh-slate/80 text-center max-w-3xl mx-auto mb-14 leading-relaxed">
            I combine emotional clarity, communication mastery, and evidence based decision strategies to help leaders move through uncertainty with confidence. My approach brings together structured reflection, relational intelligence, and actionable planning so you can shift from reactivity to conscious leadership.
          </p>
          
          {/* Three Pillars */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {frameworkPillars.map((pillar, index) => (
              <div key={index} className="text-center">
                <div className="relative h-56 mb-6 rounded-lg overflow-hidden">
                  <img 
                    src={pillar.image}
                    alt={pillar.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-gmh-slate font-bold uppercase tracking-wider text-sm mb-3">{pillar.title}</h3>
                <p className="text-gmh-slate/80 text-sm leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <Button 
              onClick={() => navigate(`/mentor/${username}`)}
              className="bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold px-10 py-5 rounded-full text-base"
            >
              LEARN MORE INSIDE MY FYM PROFILE
            </Button>
          </div>
        </div>
      </section>

      {/* ===== MY ACTIVE CIRCLES ===== */}
      {mentorCircles.length > 0 && (
        <section className="py-20 px-8 bg-[#F8F6F1]">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-display font-black text-3xl md:text-4xl text-gmh-slate text-center mb-4 tracking-wide" style={{ fontVariant: 'small-caps' }}>
              {profile?.full_name ? `${profile.full_name}'s Circles` : "Active Circles"}
            </h2>
            <p className="text-gmh-slate/70 text-center mb-14 max-w-2xl mx-auto">
              Join a learning community designed to support your growth.
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mentorCircles.map((circle) => (
                <div 
                  key={circle.id}
                  className="bg-white rounded-2xl shadow-sm overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                  onClick={() => navigate(`/circles/${circle.id}`)}
                >
                  {/* Circle Image */}
                  <div className="relative h-48 bg-gradient-to-br from-amber-400 to-orange-500">
                    {(circle.cover_image_url || circle.image_url) ? (
                      <img 
                        src={circle.cover_image_url || circle.image_url} 
                        alt={circle.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Users className="w-16 h-16 text-white/50" />
                      </div>
                    )}
                  </div>
                  
                  {/* Circle Info */}
                  <div className="p-6">
                    <h3 className="font-bold text-gmh-slate text-lg mb-2">{circle.name}</h3>
                    <p className="text-gmh-slate/70 text-sm mb-4 line-clamp-2">
                      {circle.description || 'Strengthen emotional clarity and aligned decision making in a supportive group space.'}
                    </p>
                    
                    <div className="mb-3">
                      <p className="text-gmh-slate font-bold text-xs mb-2">Highlights:</p>
                      <ul className="text-gmh-slate/70 text-xs space-y-1">
                        <li>• {circle.topic}</li>
                        <li>• Communication, Leadership</li>
                        <li>• Decision making</li>
                      </ul>
                    </div>

                    <div className="mb-4">
                      <p className="text-gmh-slate font-bold text-xs mb-2">Topics:</p>
                      <ul className="text-gmh-slate/70 text-xs space-y-1">
                        <li>• Weekly live calls</li>
                        <li>• Shared community threads</li>
                        <li>• Resources and exercises</li>
                      </ul>
                    </div>
                    
                    <p className="text-gmh-amber font-semibold text-xs mb-4">
                      A supportive group for founders committed to growth.
                    </p>
                    
                    <Button 
                      className="w-full bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold rounded-full py-3"
                    >
                      Join This Circle
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== READY TO TAKE THE NEXT STEP ===== */}
      <section className="relative">
        <div className="flex flex-col lg:flex-row min-h-[500px]">
          {/* Left Side - Content */}
          <div className="flex-1 flex flex-col justify-center px-8 lg:px-16 py-12 bg-[#F8F6F1]">
            <h2 className="font-display font-black text-3xl md:text-4xl text-gmh-slate mb-10 tracking-wide" style={{ fontVariant: 'small-caps' }}>
              Ready to take the next step?
            </h2>
            
            <div className="flex flex-col gap-4 max-w-sm">
              <Button 
                onClick={handleConnect}
                disabled={isConnecting || hasConnected}
                className="bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold px-8 py-6 rounded-full text-base"
              >
                Book A Session
              </Button>
              <Button 
                onClick={() => navigate(`/mentor/${username}`)}
                className="bg-gmh-amber hover:bg-gmh-amber/90 text-white font-bold px-8 py-6 rounded-full text-base border-0"
              >
                Visit My Full GetMyselfHelp Profile
              </Button>
            </div>
            
            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-10">
              <div className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-gmh-slate/80 transition-colors">
                <Linkedin className="w-5 h-5" />
              </div>
              <div className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-gmh-slate/80 transition-colors">
                <Globe className="w-5 h-5" />
              </div>
              <div className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-gmh-slate/80 transition-colors">
                <Instagram className="w-5 h-5" />
              </div>
              <div className="w-10 h-10 bg-gmh-slate rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-gmh-slate/80 transition-colors">
                <Facebook className="w-5 h-5" />
              </div>
            </div>
          </div>
          
          {/* Right Side - Image */}
          <div className="flex-1 relative min-h-[400px] lg:min-h-0">
            {profile.avatar_url ? (
              <img 
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-500" />
            )}
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-16 px-8 bg-[#F8F6F1] text-center border-t border-gmh-slate/10">
        <h2 className="font-display font-black text-2xl md:text-3xl text-gmh-slate mb-4 tracking-wide" style={{ fontVariant: 'small-caps' }}>
          Powered by GetMyselfHelp™
        </h2>
        <p className="text-gmh-slate/60 uppercase tracking-[0.2em] text-xs mb-8 font-medium">
          "FIND YOUR MENTOR - HELPING THE WORLD FIND THE RIGHT GUIDANCE."
        </p>
        
        <Button 
          onClick={() => navigate('/')}
          className="bg-gmh-slate hover:bg-gmh-slate/90 text-white font-bold px-10 py-4 rounded-full mb-10"
        >
          Get Myself Help
        </Button>
        
        <div className="flex flex-wrap justify-center gap-6 text-gmh-slate/60 text-sm">
          <Link to="/privacy" className="hover:text-gmh-slate transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-gmh-slate transition-colors">Terms</Link>
          <Link to="/about" className="hover:text-gmh-slate transition-colors">About GMH</Link>
        </div>
      </footer>
    </div>
  );
};

export default MentorWebsitePage;
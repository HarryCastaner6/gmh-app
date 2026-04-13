import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProfileAvatar } from '@/components/ui/profile-avatar';
import { Progress } from "@/components/ui/progress";
import { Heart, X, MapPin, Star, Clock, DollarSign, MessageCircle, Target, Brain, Users, Eye, BarChart3 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface EnhancedMentor {
  id: string;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  mentor_rating: number;
  total_mentees: number;
  verification_data?: {
    expertise_areas?: string[];
    company?: string;
    job_title?: string;
    years_of_experience?: number;
  };
  match_score?: {
    overall_score: number;
    personality_score: number;
    communication_score: number;
    learning_score: number;
    expertise_score: number;
    availability_score: number;
    dei_score: number;
    soft_skills_score: number;
    score_factors: any;
  };
}

interface EnhancedSwipeCardsProps {
  mentors: EnhancedMentor[];
  onSwipe: (mentorId: string, direction: 'left' | 'right') => void;
}

export const SwipeCards = ({ mentors, onSwipe }: EnhancedSwipeCardsProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const currentMentor = mentors[currentIndex];

  const getMatchStrengthColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getMatchStrengthLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Low Match';
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (!currentMentor) return;

    onSwipe(currentMentor.id, direction);
    
            toast({
              title: direction === 'right' ? "Match!" : "Passed",
              description: direction === 'right' 
                ? `You're interested in ${currentMentor.full_name}. They'll be notified!`
                : `You passed on ${currentMentor.full_name}`,
            });

    setCurrentIndex(prev => prev + 1);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const centerX = rect.left + rect.width / 2;
    const offsetX = e.clientX - centerX;
    const offsetY = e.clientY - rect.top;

    setDragOffset({ x: offsetX, y: offsetY });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    if (Math.abs(dragOffset.x) > 100) {
      handleSwipe(dragOffset.x > 0 ? 'right' : 'left');
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const rect = cardRef.current?.getBoundingClientRect();
      if (!rect) return;

      const centerX = rect.left + rect.width / 2;
      const offsetX = e.clientX - centerX;
      const offsetY = e.clientY - rect.top;

      setDragOffset({ x: offsetX, y: offsetY });
    };

    const handleGlobalMouseUp = () => {
      if (!isDragging) return;
      
      setIsDragging(false);
      
      if (Math.abs(dragOffset.x) > 100) {
        handleSwipe(dragOffset.x > 0 ? 'right' : 'left');
      } else {
        setDragOffset({ x: 0, y: 0 });
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, dragOffset.x]);

  if (currentIndex >= mentors.length) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="w-12 h-12 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-gmh-slate mb-4">
          No More Mentors
        </h3>
        <p className="text-muted-foreground mb-8">
          You've viewed all available mentors. Try adjusting your filters to see more!
        </p>
        <Button variant="hero" onClick={() => setCurrentIndex(0)}>
          Start Over
        </Button>
      </div>
    );
  }

  if (!currentMentor) return null;

  const rotation = dragOffset.x * 0.1;
  const opacity = Math.max(0.8, 1 - Math.abs(dragOffset.x) / 300);

  return (
    <div className="relative h-[600px] w-full max-w-md mx-auto">
      {/* Background cards for depth */}
      {mentors.slice(currentIndex + 1, currentIndex + 3).map((mentor, index) => (
        <Card
          key={mentor.id}
          className="absolute inset-0 bg-white shadow-lg"
          style={{
            zIndex: 10 - index,
            transform: `scale(${0.95 - index * 0.05}) translateY(${index * 8}px)`,
            opacity: 0.7 - index * 0.2,
          }}
        >
          <div className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <ProfileAvatar 
                avatarUrl={mentor.avatar_url}
                fullName={mentor.full_name}
                size="lg"
              />
              <div>
                <h3 className="text-xl font-bold text-gmh-slate">{mentor.full_name}</h3>
                <p className="text-muted-foreground">{mentor.verification_data?.job_title}</p>
              </div>
            </div>
          </div>
        </Card>
      ))}

      {/* Main card */}
      <Card
        ref={cardRef}
        className="absolute inset-0 bg-white shadow-elegant cursor-grab active:cursor-grabbing select-none overflow-hidden"
        style={{
          zIndex: 20,
          transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${rotation}deg)`,
          opacity,
          transition: isDragging ? 'none' : 'all 0.3s ease-out',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <CardHeader className="pb-4">
          {/* Match Score Header */}
          {currentMentor.match_score && (
            <div className={`mb-4 p-3 rounded-lg border ${getMatchStrengthColor(currentMentor.match_score.overall_score)}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">
                  {getMatchStrengthLabel(currentMentor.match_score.overall_score)}
                </span>
                <span className="font-bold text-lg">
                  {Math.round(currentMentor.match_score.overall_score)}%
                </span>
              </div>
              <Progress 
                value={currentMentor.match_score.overall_score} 
                className="h-2"
              />
            </div>
          )}

          <div className="flex items-center gap-4">
            <ProfileAvatar 
              avatarUrl={currentMentor.avatar_url}
              fullName={currentMentor.full_name}
              size="lg"
              className="w-20 h-20"
            />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gmh-slate">{currentMentor.full_name}</h3>
              <p className="text-muted-foreground text-lg">{currentMentor.verification_data?.job_title || 'Mentor'}</p>
              <p className="text-gmh-amber font-medium">{currentMentor.verification_data?.company || 'Professional Mentor'}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Match breakdown */}
          {currentMentor.match_score && (
            <div className="bg-muted-light p-4 rounded-lg">
              <h4 className="font-semibold text-gmh-slate mb-3 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Match Breakdown
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Personality', score: currentMentor.match_score.personality_score, icon: Brain },
                  { label: 'Communication', score: currentMentor.match_score.communication_score, icon: MessageCircle },
                  { label: 'Learning Style', score: currentMentor.match_score.learning_score, icon: Eye },
                  { label: 'Expertise', score: currentMentor.match_score.expertise_score, icon: BarChart3 },
                ].map(({ label, score, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-2">
                    <Icon className="w-3 h-3 text-gmh-amber" />
                    <span className="text-xs">{label}:</span>
                    <span className="font-medium text-gmh-slate">{Math.round(score || 0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              {currentMentor.mentor_rating} ({currentMentor.total_mentees} mentees)
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4 text-gmh-amber" />
              {currentMentor.verification_data?.years_of_experience || 0}+ years exp
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gmh-slate mb-2">Expertise</h4>
            <div className="flex flex-wrap gap-2">
              {currentMentor.verification_data?.expertise_areas?.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              )) || <Badge variant="outline">General Mentoring</Badge>}
              {(currentMentor.verification_data?.expertise_areas?.length || 0) > 4 && (
                <Badge variant="outline">+{(currentMentor.verification_data?.expertise_areas?.length || 0) - 4} more</Badge>
              )}
            </div>
          </div>

          {currentMentor.bio && (
            <div>
              <h4 className="font-semibold text-gmh-slate mb-2">About</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {currentMentor.bio}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action buttons */}
      <div className="absolute bottom-[-80px] left-1/2 transform -translate-x-1/2 flex gap-6 z-30">
        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 rounded-full border-2 border-red-200 hover:border-red-400 hover:bg-red-50"
          onClick={() => handleSwipe('left')}
        >
          <X className="w-8 h-8 text-red-500" />
        </Button>
        
        <Button
          variant="outline"
          size="lg"
          className="w-12 h-12 rounded-full border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50"
        >
          <MessageCircle className="w-6 h-6 text-blue-500" />
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 rounded-full border-2 border-green-200 hover:border-green-400 hover:bg-green-50"
          onClick={() => handleSwipe('right')}
        >
          <Heart className="w-8 h-8 text-green-500" />
        </Button>
      </div>

      {/* Swipe indicators */}
      {isDragging && (
        <>
          {dragOffset.x > 50 && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30">
              <div className="bg-green-500 text-white px-6 py-3 rounded-full font-bold text-lg rotate-12">
                INTERESTED
              </div>
            </div>
          )}
          {dragOffset.x < -50 && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30">
              <div className="bg-red-500 text-white px-6 py-3 rounded-full font-bold text-lg -rotate-12">
                PASS
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Brain, 
  TrendingUp, 
  Users, 
  Heart, 
  MessageCircle, 
  BookOpen,
  Zap,
  Target,
  Lightbulb,
  BarChart3,
  Star,
  Eye,
  Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

interface MatchInsight {
  factor: string;
  score: number;
  weight: number;
  description: string;
}

interface MatchData {
  personality: number;
  communication: number;
  learning: number;
  expertise: number;
  availability: number;
  dei: number;
  soft_skills: number;
}

interface MatchInsightsProps {
  matchScore?: {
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
  mentorName?: string;
}

export const MatchInsights = ({ matchScore, mentorName }: MatchInsightsProps) => {
  const { user } = useAuth();
  const [insights, setInsights] = useState<MatchInsight[]>([]);
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [averageScore, setAverageScore] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && !matchScore) {
      fetchMatchInsights();
    } else if (matchScore) {
      setLoading(false);
      setAverageScore(matchScore.overall_score);
      setTotalMatches(1);
    }
  }, [user, matchScore]);

  const fetchMatchInsights = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch match scores and algorithm config
      const [matchScoresRes, configRes] = await Promise.all([
        supabase
          .from('mentor_match_scores')
          .select('*')
          .eq('user_id', user.id)
          .order('overall_score', { ascending: false }),
        supabase
          .from('match_algorithm_configs')
          .select('*')
          .eq('is_active', true)
          .single()
      ]);

      const matchScores = matchScoresRes.data || [];
      const config = configRes.data;

      if (matchScores.length === 0) {
        setLoading(false);
        return;
      }

      // Calculate average scores
      const avgScores = matchScores.reduce((acc, score) => ({
        personality: acc.personality + (score.personality_score || 0),
        communication: acc.communication + (score.communication_score || 0),
        learning: acc.learning + (score.learning_score || 0),
        expertise: acc.expertise + (score.expertise_score || 0),
        availability: acc.availability + (score.availability_score || 0),
        dei: acc.dei + (score.dei_score || 0),
        soft_skills: acc.soft_skills + (score.soft_skills_score || 0),
      }), {
        personality: 0,
        communication: 0,
        learning: 0,
        expertise: 0,
        availability: 0,
        dei: 0,
        soft_skills: 0,
      });

      const count = matchScores.length;
      Object.keys(avgScores).forEach(key => {
        avgScores[key as keyof MatchData] = avgScores[key as keyof MatchData] / count;
      });

      setMatchData(avgScores);
      setTotalMatches(count);
      setAverageScore(matchScores.reduce((sum, score) => sum + score.overall_score, 0) / count);

      // Generate insights based on config weights and scores
      const insightsData: MatchInsight[] = [
        {
          factor: 'Personality Compatibility',
          score: avgScores.personality,
          weight: config?.personality_weight || 0.2,
          description: 'How well your personality aligns with mentors'
        },
        {
          factor: 'Communication Style',
          score: avgScores.communication,
          weight: config?.communication_weight || 0.15,
          description: 'Compatibility in communication preferences'
        },
        {
          factor: 'Learning Approach',
          score: avgScores.learning,
          weight: config?.learning_weight || 0.15,
          description: 'Alignment with your preferred learning style'
        },
        {
          factor: 'Expertise Match',
          score: avgScores.expertise,
          weight: config?.expertise_weight || 0.25,
          description: 'Relevance of mentor expertise to your goals'
        },
        {
          factor: 'Availability Sync',
          score: avgScores.availability,
          weight: config?.availability_weight || 0.15,
          description: 'Schedule compatibility for sessions'
        },
        {
          factor: 'DEI Alignment',
          score: avgScores.dei,
          weight: config?.dei_weight || 0.05,
          description: 'Diversity and inclusion preferences'
        },
        {
          factor: 'Soft Skills',
          score: avgScores.soft_skills,
          weight: config?.soft_skills_weight || 0.05,
          description: 'Complementary soft skills development'
        }
      ];

      setInsights(insightsData.sort((a, b) => b.score - a.score));
    } catch (error) {
      console.error('Error fetching match insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 90) return 'default';
    if (score >= 80) return 'secondary';
    if (score >= 70) return 'outline';
    return 'destructive';
  };

  const radarData = insights.map(insight => ({
    factor: insight.factor.split(' ')[0],
    score: Math.round(insight.score),
    fullName: insight.factor
  }));

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-20 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!matchData && !matchScore) {
    return (
      <Card className="text-center p-12">
        <Brain className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Match Data Available</h3>
        <p className="text-gray-500 mb-6">
          Start swiping on mentors to see your matching insights!
        </p>
        <Button>Find Mentors</Button>
      </Card>
    );
  }

  // If we have a specific match score, show detailed breakdown
  if (matchScore) {
    const scoreBreakdown = [
      {
        label: 'Personality Match',
        score: matchScore.personality_score,
        icon: Brain,
        description: 'Based on Big Five personality traits compatibility',
      },
      {
        label: 'Communication Style',
        score: matchScore.communication_score,
        icon: MessageCircle,
        description: 'How well your communication styles align',
      },
      {
        label: 'Learning Alignment',
        score: matchScore.learning_score,
        icon: Eye,
        description: 'Compatibility between your learning style and their teaching approach',
      },
      {
        label: 'Expertise Relevance',
        score: matchScore.expertise_score,
        icon: BarChart3,
        description: 'How well their expertise matches your goals and interests',
      },
      {
        label: 'Availability Match',
        score: matchScore.availability_score,
        icon: Clock,
        description: 'How well your schedules and availability align',
      },
      {
        label: 'Soft Skills',
        score: matchScore.soft_skills_score,
        icon: Users,
        description: 'Complementary soft skills and working styles',
      }
    ];

    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-hero rounded-full flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gmh-slate">
                Match Insights {mentorName ? `with ${mentorName}` : ''}
              </h3>
              <p className="text-muted-foreground font-normal">
                Transparent breakdown of your compatibility score
              </p>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Overall Score */}
          <div className="bg-muted-light p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-lg font-semibold text-gmh-slate">Overall Match Score</h4>
                <p className="text-sm text-muted-foreground">
                  {matchScore.overall_score >= 80 ? 'Excellent compatibility' :
                   matchScore.overall_score >= 60 ? 'Good compatibility' :
                   matchScore.overall_score >= 40 ? 'Fair compatibility' : 'Limited compatibility'}
                </p>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${getScoreColor(matchScore.overall_score)}`}>
                  {Math.round(matchScore.overall_score)}%
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-4 h-4 text-gmh-amber" />
                  <span className="text-sm text-muted-foreground">AI Calculated</span>
                </div>
              </div>
            </div>
            <Progress value={matchScore.overall_score} className="h-3" />
          </div>

          {/* Detailed Breakdown */}
          <div>
            <h4 className="text-lg font-semibold text-gmh-slate mb-4">Detailed Compatibility Breakdown</h4>
            <div className="grid gap-4 md:grid-cols-2">
              {scoreBreakdown.map((item) => (
                <Card key={item.label} className="border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-5 h-5 text-gmh-amber" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h5 className="font-semibold text-gmh-slate text-sm">{item.label}</h5>
                          <span className={`font-bold text-sm ${getScoreColor(item.score || 0)}`}>
                            {Math.round(item.score || 0)}%
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                          {item.description}
                        </p>
                        <Progress value={item.score || 0} className="h-2 mb-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Otherwise show comprehensive insights view
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Average Match</span>
              <TrendingUp className="w-4 h-4 text-gmh-amber" />
            </div>
            <div className={`text-2xl font-bold ${getScoreColor(averageScore)}`}>
              {Math.round(averageScore)}%
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Across {totalMatches} mentors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Top Factor</span>
              <Star className="w-4 h-4 text-gmh-amber" />
            </div>
            <div className="text-lg font-bold text-gmh-slate">
              {insights[0]?.factor.split(' ')[0] || 'N/A'}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {Math.round(insights[0]?.score || 0)}% average score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Matches</span>
              <Users className="w-4 h-4 text-gmh-amber" />
            </div>
            <div className="text-2xl font-bold text-gmh-slate">
              {totalMatches}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Mentors analyzed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Insights */}
      <Tabs defaultValue="factors" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="factors">Match Factors</TabsTrigger>
          <TabsTrigger value="radar">Compatibility Chart</TabsTrigger>
          <TabsTrigger value="improvement">Improvement Tips</TabsTrigger>
        </TabsList>

        <TabsContent value="factors" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">
                      {insight.factor}
                    </CardTitle>
                    <Badge variant={getScoreBadgeVariant(insight.score)}>
                      {Math.round(insight.score)}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <Progress value={insight.score} className="mb-2" />
                  <p className="text-xs text-gray-600 mb-2">
                    {insight.description}
                  </p>
                  <div className="text-xs text-gray-500">
                    Weight: {Math.round(insight.weight * 100)}%
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="radar">
          <Card>
            <CardHeader>
              <CardTitle>Compatibility Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="factor" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar
                    name="Match Score"
                    dataKey="score"
                    stroke="#D4AF37"
                    fill="#D4AF37"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="improvement">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  Improvement Areas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {insights
                  .filter(insight => insight.score < 75)
                  .slice(0, 3)
                  .map((insight, index) => (
                    <div key={index} className="p-3 bg-yellow-50 rounded-lg">
                      <h4 className="font-medium text-sm mb-1">{insight.factor}</h4>
                      <p className="text-xs text-gray-600">
                        Consider updating your profile to better reflect your {insight.factor.toLowerCase()} preferences.
                      </p>
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-500" />
                  Strong Points
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {insights
                  .filter(insight => insight.score >= 85)
                  .slice(0, 3)
                  .map((insight, index) => (
                    <div key={index} className="p-3 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-sm mb-1">{insight.factor}</h4>
                      <p className="text-xs text-gray-600">
                        Excellent compatibility! This is helping you find great mentor matches.
                      </p>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
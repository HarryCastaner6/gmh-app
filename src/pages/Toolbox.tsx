import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Link2, PaintBucket, BarChart3, Palette, Mail, Calendar, 
  Video, HeadphonesIcon, Eye, Sparkles, Loader2, Check, 
  Crown, Zap, Shield, ArrowRight, Star
} from 'lucide-react';
import { toast } from 'sonner';
import { FoundingMemberBadge } from '@/components/subscription';

interface AvailableFeature {
  id: string;
  feature_key: string;
  name: string;
  description: string | null;
  monthly_price_cents: number;
  yearly_price_cents: number | null;
  category: string;
  is_active: boolean;
  is_partner_included: boolean;
  sort_order: number;
  stripe_monthly_price_id: string | null;
  stripe_yearly_price_id: string | null;
}

const FEATURE_ICONS: Record<string, React.ReactNode> = {
  vanity_url: <Link2 className="w-6 h-6" />,
  mentor_webpage: <PaintBucket className="w-6 h-6" />,
  mentor_webpage_vanity_url: <Link2 className="w-6 h-6" />,
  website_builder: <PaintBucket className="w-6 h-6" />,
  advanced_analytics: <BarChart3 className="w-6 h-6" />,
  custom_branding: <Palette className="w-6 h-6" />,
  email_marketing: <Mail className="w-6 h-6" />,
  scheduling_integration: <Calendar className="w-6 h-6" />,
  video_hosting: <Video className="w-6 h-6" />,
  priority_support: <HeadphonesIcon className="w-6 h-6" />,
  white_label: <Eye className="w-6 h-6" />,
  advanced_seo: <Sparkles className="w-6 h-6" />,
  ai_recommendations: <Star className="w-6 h-6" />,
};

const CATEGORY_LABELS: Record<string, string> = {
  branding: 'Branding & Customization',
  analytics: 'Analytics & Insights',
  marketing: 'Marketing Tools',
  integrations: 'Integrations',
  content: 'Content & Media',
  support: 'Support & Services',
  visibility: 'Visibility & Discovery',
};

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(0)}`;
}

interface FeatureCardProps {
  feature: AvailableFeature;
  isOwned: boolean;
  isFoundingMember: boolean;
  onPurchase: (feature: AvailableFeature, billingCycle: 'monthly' | 'yearly') => void;
  isLoading: boolean;
  onPreview?: () => void;
}

function FeatureCard({ feature, isOwned, isFoundingMember, onPurchase, isLoading, onPreview }: FeatureCardProps) {
  const icon = FEATURE_ICONS[feature.feature_key] || <Sparkles className="w-6 h-6" />;
  const includedForFounding = feature.is_partner_included && isFoundingMember;
  
  return (
    <Card className={`relative flex flex-col transition-all hover:shadow-lg ${isOwned || includedForFounding ? 'border-green-500/50 bg-green-50/30' : ''}`}>
      {includedForFounding && (
        <Badge className="absolute -top-2 -right-2 bg-amber-500 text-xs">
          <Crown className="w-3 h-3 mr-1" /> Included
        </Badge>
      )}
      {isOwned && !includedForFounding && (
        <Badge className="absolute -top-2 -right-2 bg-green-500 text-xs">
          <Check className="w-3 h-3 mr-1" /> Active
        </Badge>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{feature.name}</CardTitle>
            <Badge variant="outline" className="mt-1 text-xs">
              {CATEGORY_LABELS[feature.category] || feature.category}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1">
        <CardDescription className="text-sm">
          {feature.description}
        </CardDescription>
      </CardContent>
      
      <CardFooter className="pt-4 border-t flex flex-col gap-3">
        <div className="flex items-center justify-between w-full">
          <div>
            <span className="text-2xl font-bold text-primary">
              {formatPrice(feature.monthly_price_cents)}
            </span>
            <span className="text-muted-foreground text-sm">/month</span>
          </div>
          {feature.yearly_price_cents && (
            <div className="text-right">
              <span className="text-sm text-muted-foreground">or </span>
              <span className="font-semibold">
                {formatPrice(feature.yearly_price_cents)}/yr
              </span>
              <Badge variant="secondary" className="ml-1 text-xs">
                Save {Math.round((1 - feature.yearly_price_cents / (feature.monthly_price_cents * 12)) * 100)}%
              </Badge>
            </div>
          )}
        </div>
        
        {isOwned || includedForFounding ? (
          <div className="flex gap-2 w-full">
            <Button disabled className="flex-1" variant="outline">
              <Check className="w-4 h-4 mr-2" /> 
              {includedForFounding ? 'Included with Partnership' : 'Active'}
            </Button>
            {onPreview && (
              <Button variant="secondary" onClick={onPreview}>
                <Eye className="w-4 h-4 mr-1" /> Preview
              </Button>
            )}
          </div>
        ) : (
          <div className="flex gap-2 w-full">
            {onPreview && (
              <Button variant="outline" onClick={onPreview}>
                <Eye className="w-4 h-4 mr-1" /> Preview
              </Button>
            )}
            <Button 
              className="flex-1"
              onClick={() => onPurchase(feature, 'monthly')}
              disabled={isLoading || !feature.stripe_monthly_price_id}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : !feature.stripe_monthly_price_id ? (
                'Coming Soon'
              ) : (
                <>Subscribe <ArrowRight className="w-4 h-4 ml-1" /></>
              )}
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

export default function Toolbox() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { plan, isFoundingMember, activeFeatures, hasFeature, canMonetize, currentPeriodEnd, transactionFeePercentage } = useSubscription();
  
  const [features, setFeatures] = useState<AvailableFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchaseLoading, setPurchaseLoading] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    async function fetchFeatures() {
      try {
        const { data, error } = await supabase
          .from('available_features')
          .select('*')
          .eq('is_active', true)
          .order('sort_order');
        
        if (error) throw error;
        setFeatures(data || []);
      } catch (error) {
        console.error('Error fetching features:', error);
        toast.error('Failed to load features');
      } finally {
        setLoading(false);
      }
    }

    fetchFeatures();
  }, []);

  const handlePurchase = async (feature: AvailableFeature, billingCycle: 'monthly' | 'yearly') => {
    if (!user) {
      toast.error('Please sign in to purchase features');
      navigate('/auth');
      return;
    }

    setPurchaseLoading(feature.id);

    try {
      const { data, error } = await supabase.functions.invoke('create-feature-checkout', {
        body: { 
          feature_key: feature.feature_key,
          billing_cycle: billingCycle
        }
      });

      if (error) throw error;
      
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to start checkout');
    } finally {
      setPurchaseLoading(null);
    }
  };

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(features.map(f => f.category)))];
  
  // Filter features by category
  const filteredFeatures = activeCategory === 'all' 
    ? features 
    : features.filter(f => f.category === activeCategory);

  // Calculate totals
  const totalMonthlyValue = features.reduce((sum, f) => sum + f.monthly_price_cents, 0);
  const activeCount = activeFeatures.length + (isFoundingMember ? features.filter(f => f.is_partner_included).length : 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-primary/10" />
        <div className="container mx-auto px-4 py-16 relative">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-4">
              <Zap className="w-3 h-3 mr-1" /> À La Carte Features
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              The Toolbox
            </h1>
            <p className="text-xl text-muted-foreground mb-6">
              Power up your mentorship with premium features. 
              Pay only for what you need, cancel anytime.
            </p>
            
            {/* Value Summary */}
            <div className="flex justify-center gap-6 flex-wrap">
              <div className="bg-card rounded-lg p-4 shadow-sm border">
                <div className="text-3xl font-bold text-primary">{features.length}</div>
                <div className="text-sm text-muted-foreground">Available Tools</div>
              </div>
              <div className="bg-card rounded-lg p-4 shadow-sm border">
                <div className="text-3xl font-bold text-primary">{activeCount}</div>
                <div className="text-sm text-muted-foreground">Active for You</div>
              </div>
              <div className="bg-card rounded-lg p-4 shadow-sm border">
                <div className="text-3xl font-bold text-primary">{formatPrice(totalMonthlyValue)}</div>
                <div className="text-sm text-muted-foreground">Total Value/mo</div>
              </div>
            </div>

            {/* Active Monetization Plan Banner */}
            {!isFoundingMember && (plan === 'starter' || plan === 'pro') && (
              <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <div className={`p-2 rounded-full ${plan === 'pro' ? 'bg-purple-100' : 'bg-green-100'}`}>
                    {plan === 'pro' ? <Star className="w-5 h-5 text-purple-600" /> : <Zap className="w-5 h-5 text-green-600" />}
                  </div>
                  <div className="text-left">
                    <p className="text-green-800 font-semibold">
                      {plan === 'starter' ? 'Starter Monetization Plan' : 'Pro Monetization Plan'} — Active
                    </p>
                    <p className="text-green-600 text-sm">
                      {plan === 'starter' ? '$7/month' : '$97/month'} • {transactionFeePercentage}% transaction fee
                      {currentPeriodEnd && ` • Renews ${new Date(currentPeriodEnd).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
                <p className="text-green-700 text-sm text-center">
                  You can create paid circles and charge members for access.
                </p>
              </div>
            )}

            {/* Free Plan Notice */}
            {!isFoundingMember && plan === 'free' && (
              <div className="mt-8 p-4 bg-muted border rounded-lg">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <p className="text-muted-foreground font-medium">
                    You're on the Free plan — Upgrade to monetize your circles
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate('/pricing')} className="mt-2">
                  View Monetization Plans <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}

            {/* Partner Banner */}
            {isFoundingMember && (
              <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-center gap-3">
                <FoundingMemberBadge size="md" />
                <p className="text-amber-800 font-medium">
                  As a Partner, you get ALL these features included for life!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-4 py-12">
        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-8">
          <TabsList className="flex flex-wrap justify-center h-auto gap-2 bg-transparent">
            {categories.map(category => (
              <TabsTrigger 
                key={category} 
                value={category}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {category === 'all' ? 'All Features' : CATEGORY_LABELS[category] || category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFeatures.map(feature => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              isOwned={hasFeature(feature.feature_key)}
              isFoundingMember={isFoundingMember}
              onPurchase={handlePurchase}
              isLoading={purchaseLoading === feature.id}
              onPreview={feature.feature_key === 'mentor_webpage' ? () => navigate('/mentor-showcase') : undefined}
            />
          ))}
        </div>

        {filteredFeatures.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No features in this category yet.</p>
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-muted/50 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">Want Everything?</h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Partners get ALL current and future features included for a one-time payment. 
            Zero transaction fees. Lifetime access. Limited to 5,000 members.
          </p>
          <Button size="lg" onClick={() => navigate('/pricing')} className="gap-2">
            <Crown className="w-5 h-5" />
            Explore Partnership
          </Button>
        </div>
      </div>

      {/* Footer */}
      <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
        <p>All features are billed monthly. Cancel anytime from your account settings.</p>
        <p className="mt-2">
          <Shield className="w-4 h-4 inline mr-1" />
          Secure payments powered by Stripe
        </p>
      </div>
    </div>
  );
}

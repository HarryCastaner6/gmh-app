import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Users, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdditionalCircle {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  price_cents: number;
  current_members: number | null;
  max_members: number | null;
  tier: string | null;
}

interface AdditionalCirclesProps {
  currentCircleId: string;
  guideId: string;
}

export const AdditionalCircles = ({ currentCircleId, guideId }: AdditionalCirclesProps) => {
  const navigate = useNavigate();
  const [circles, setCircles] = useState<AdditionalCircle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOtherCircles = async () => {
      const { data, error } = await supabase
        .from('circles')
        .select('id, name, description, image_url, price_cents, current_members, max_members, tier')
        .eq('guide_id', guideId)
        .neq('id', currentCircleId)
        .eq('is_active', true)
        .order('price_cents', { ascending: true });

      if (!error && data && data.length > 0) {
        setCircles(data);
      }
      setLoading(false);
    };

    fetchOtherCircles();
  }, [currentCircleId, guideId]);

  if (loading || circles.length === 0) return null;

  return (
    <section className="bg-secondary py-10">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-display font-black text-foreground mb-2">
            More from This Mentor
          </h3>
          <p className="text-muted-foreground text-sm">
            Discover other circles you might enjoy
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {circles.map((circle) => (
            <div
              key={circle.id}
              className="bg-card rounded-2xl shadow-card border border-border overflow-hidden cursor-pointer hover:shadow-elegant hover:scale-[1.02] transition-all duration-300"
              onClick={() => navigate(`/circles/${circle.id}`)}
            >
              {/* Image */}
              <div className="h-40 bg-muted overflow-hidden relative">
                {circle.image_url ? (
                  <img
                    src={circle.image_url}
                    alt={circle.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-hero flex items-center justify-center">
                    <Users className="h-10 w-10 text-primary-foreground/50" />
                  </div>
                )}
                {/* Tier badge */}
                {circle.tier && circle.tier !== 'free' && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold">
                    <Crown className="h-3 w-3" />
                    {circle.tier.charAt(0).toUpperCase() + circle.tier.slice(1)}
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="p-5">
                <h4 className="font-display font-bold text-foreground text-lg mb-1 line-clamp-1">
                  {circle.name}
                </h4>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {circle.description || 'Join this circle to learn and grow together.'}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {circle.current_members || 0} members
                  </span>
                  <Button
                    size="sm"
                    className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold rounded-full px-5"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/circles/${circle.id}`);
                    }}
                  >
                    {circle.price_cents > 0
                      ? `€${(circle.price_cents / 100).toFixed(0)}/mo`
                      : 'Free'}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Calendar, DollarSign } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface CircleHomeProps {
  circle: {
    id: string;
    name: string;
    description: string | null;
    topic: string;
    current_members: number | null;
    max_members: number | null;
    price_cents: number;
    image_url: string | null;
  };
}

export function CircleHome({ circle }: CircleHomeProps) {
  const [memberCount, setMemberCount] = useState(circle.current_members || 0);

  useEffect(() => {
    // Set up realtime subscription for member changes
    const channel = supabase
      .channel('circle-members-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'circle_members',
          filter: `circle_id=eq.${circle.id}`
        },
        async (payload) => {
          console.log('Member change detected:', payload);
          
          // Fetch updated count
          const { count, error } = await supabase
            .from('circle_members')
            .select('*', { count: 'exact', head: true })
            .eq('circle_id', circle.id)
            .eq('payment_status', 'active');

          if (!error && count !== null) {
            setMemberCount(count);
            
            // Also update the circles table count
            await supabase
              .from('circles')
              .update({ current_members: count })
              .eq('id', circle.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [circle.id]);

  return (
    <div className="space-y-6">
      {circle.image_url && (
        <div className="w-full h-64 rounded-lg overflow-hidden">
          <img 
            src={circle.image_url} 
            alt={circle.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold mb-2">{circle.name}</h1>
        <Badge variant="secondary" className="mb-4">{circle.topic}</Badge>
        
        {circle.description && (
          <p className="text-muted-foreground text-lg leading-relaxed">
            {circle.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Price</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(circle.price_cents / 100).toFixed(0)}
            </div>
            <p className="text-xs text-muted-foreground">Per month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Active</div>
            <p className="text-xs text-muted-foreground">Accepting members</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What You'll Get</CardTitle>
          <CardDescription>Benefits of joining this circle</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>Direct access to experienced mentors and guides</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>Exclusive learning materials and resources</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>Community discussions and peer support</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>Regular live meetings and Q&A sessions</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✓</span>
              <span>AI-powered insights and recommendations from Scout</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

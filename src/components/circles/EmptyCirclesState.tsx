import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CirclePlus, Users, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";

interface EmptyCirclesStateProps {
  hasError?: boolean;
  onRetry?: () => void;
}

export function EmptyCirclesState({ hasError = false, onRetry }: EmptyCirclesStateProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  
  const isMentor = profile?.is_mentor && profile?.mentor_verification_status === 'approved';

  if (hasError) {
    return (
      <div className="py-16 px-4">
        <Card className="max-w-lg mx-auto border-dashed">
          <CardContent className="flex flex-col items-center text-center py-12">
            <div className="rounded-full bg-destructive/10 p-4 mb-4">
              <Sparkles className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Something went wrong</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              We couldn't load the circles. This might be a temporary issue.
            </p>
            {onRetry && (
              <Button onClick={onRetry} variant="outline">
                Try Again
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-16 px-4">
      <Card className="max-w-2xl mx-auto border-dashed bg-gradient-to-br from-primary/5 to-secondary/5">
        <CardContent className="flex flex-col items-center text-center py-12">
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-2">No circles available yet</h3>
          <p className="text-muted-foreground mb-6 max-w-md">
            Be the first to create one and start building your community.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => navigate(user ? "/create-circle" : "/signup")}
              className="gap-2"
            >
              <CirclePlus className="h-4 w-4" />
              Create Your First Circle
              <ArrowRight className="h-4 w-4" />
            </Button>

            {user && !isMentor ? (
              <Button
                onClick={() => navigate("/mentor-application")}
                variant="outline"
                className="gap-2"
              >
                Become a Mentor
              </Button>
            ) : !user ? (
              <Button
                onClick={() => navigate("/login")}
                variant="outline"
              >
                Sign In
              </Button>
            ) : null}
          </div>

          {/* Decorative elements */}
          <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span>Live Learning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary/80" />
              <span>Expert Guides</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-secondary/80" />
              <span>Community</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

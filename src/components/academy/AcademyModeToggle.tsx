import { HeartToggle } from "@/components/ui/heart-toggle";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useProfile } from "@/contexts/ProfileContext";
import { cn } from "@/lib/utils";

export const AcademyModeToggle = () => {
  const { profileType, setProfileType, isFinderMode, isMentorMode } = useProfile();

  const modes = [
    {
      type: 'finder' as const,
      title: 'Help Center',
      description: 'Focused on learning, growing, and achieving your goals',
      color: 'from-blue-500 to-purple-600',
      features: ['Personalized Learning Paths', 'Goal Tracking', 'Skill Assessments', 'Progress Analytics']
    },
    {
      type: 'mentor' as const,
      title: 'Business Resources',
      description: 'Tools and resources for effective mentorship',
      color: 'from-green-500 to-emerald-600',
      features: ['Mentee Management', 'Teaching Resources', 'Impact Analytics', 'Mentor Community']
    }
  ];

  return (
    <div className="space-y-6">
      {/* Toggle Switch */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Label className="text-base font-semibold">Academy Mode</Label>
            <p className="text-sm text-muted-foreground">
              Switch between Finder and Mentor academy experiences
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Label htmlFor="academy-mode" className="text-sm font-medium">
              Finder
            </Label>
            <HeartToggle
              id="academy-mode"
              checked={isMentorMode}
              onCheckedChange={(checked) => setProfileType(checked ? 'mentor' : 'finder')}
            />
            <Label htmlFor="academy-mode" className="text-sm font-medium">
              Mentor
            </Label>
          </div>
        </div>
      </Card>

      {/* Mode Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {modes.map((mode) => {
          const isActive = profileType === mode.type;

          return (
            <Card 
              key={mode.type}
              className={cn(
                "transition-all duration-300 cursor-pointer hover:shadow-lg",
                isActive && "ring-2 ring-gmh-amber shadow-elegant"
              )}
              onClick={() => setProfileType(mode.type)}
            >
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{mode.title}</h3>
                      {isActive && (
                        <Badge variant="secondary" className="bg-gmh-amber text-white text-xs mt-1">
                          Active
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-muted-foreground text-sm">
                    {mode.description}
                  </p>

                  {/* Features */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Key Features:</span>
                    <ul className="space-y-1">
                      {mode.features.map((feature, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-center space-x-2">
                          <span className="w-1.5 h-1.5 bg-gmh-amber rounded-full flex-shrink-0"></span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
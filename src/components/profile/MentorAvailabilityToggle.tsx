import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, AlertCircle, CheckCircle, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface MentorAvailabilityToggleProps {
  currentStatus?: string;
  onStatusChange?: (newStatus: string) => void;
}

const availabilityOptions = [
  {
    value: 'available',
    label: 'Available',
    description: 'Actively accepting new mentees',
    icon: CheckCircle,
    color: 'bg-green-100 text-green-800 border-green-200',
    badgeColor: 'bg-green-500 text-white'
  },
  {
    value: 'limited',
    label: 'Limited Availability',
    description: 'Accepting only a few new mentees',
    icon: Clock,
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    badgeColor: 'bg-yellow-500 text-white'
  },
  {
    value: 'unavailable',
    label: 'Not Available',
    description: 'Not accepting new mentees at this time',
    icon: AlertCircle,
    color: 'bg-red-100 text-red-800 border-red-200',
    badgeColor: 'bg-red-500 text-white'
  }
];

export function MentorAvailabilityToggle({ currentStatus = 'available', onStatusChange }: MentorAvailabilityToggleProps) {
  const { user } = useAuth();
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const currentOption = availabilityOptions.find(option => option.value === status) || availabilityOptions[0];

  const handleStatusChange = async (newStatus: string) => {
    if (!user) return;

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ availability_status: newStatus })
        .eq('id', user.id);

      if (error) throw error;

      setStatus(newStatus);
      onStatusChange?.(newStatus);
      
      const selectedOption = availabilityOptions.find(option => option.value === newStatus);
      toast.success(`Availability updated to: ${selectedOption?.label}`);
    } catch (error) {
      console.error('Error updating availability:', error);
      toast.error('Failed to update availability status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="shadow-card border-border">
      <CardHeader>
        <CardTitle className="text-gmh-slate flex items-center gap-2">
          <Users className="w-5 h-5" />
          Mentorship Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status Display */}
        <div className={`p-4 rounded-lg border ${currentOption.color}`}>
          <div className="flex items-center gap-3">
            <currentOption.icon className="w-5 h-5" />
            <div className="flex-1">
              <div className="font-medium">{currentOption.label}</div>
              <div className="text-sm opacity-80">{currentOption.description}</div>
            </div>
            <Badge className={currentOption.badgeColor}>
              Current
            </Badge>
          </div>
        </div>

        {/* Status Selector */}
        <div>
          <label className="text-sm font-medium text-gmh-slate mb-2 block">
            Update Your Availability
          </label>
          <Select value={status} onValueChange={handleStatusChange} disabled={isUpdating}>
            <SelectTrigger className="bg-muted border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availabilityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <option.icon className="w-4 h-4" />
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-xs text-muted-foreground">{option.description}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {availabilityOptions.map((option) => (
            <Button
              key={option.value}
              variant={status === option.value ? "default" : "outline"}
              size="sm"
              onClick={() => handleStatusChange(option.value)}
              disabled={isUpdating || status === option.value}
              className="flex flex-col items-center gap-1 h-auto py-3"
            >
              <option.icon className="w-4 h-4" />
              <span className="text-xs">{option.label}</span>
            </Button>
          ))}
        </div>

        {/* Info Text */}
        <div className="text-xs text-muted-foreground bg-muted-light p-3 rounded-lg">
          <div className="font-medium mb-1">💡 Availability Settings Help:</div>
          <ul className="space-y-1">
            <li>• <strong>Available:</strong> Your profile appears prominently in search results</li>
            <li>• <strong>Limited:</strong> Your profile shows with a "limited availability" badge</li>
            <li>• <strong>Not Available:</strong> Your profile is less prominently displayed</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
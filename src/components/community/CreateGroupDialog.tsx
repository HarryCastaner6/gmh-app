import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCommunity, type MentorshipGroup } from '@/hooks/useCommunity';

interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateGroupDialog = ({ open, onOpenChange }: CreateGroupDialogProps) => {
  const { createGroup, loading } = useCommunity();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    group_type: '' as MentorshipGroup['group_type'] | '',
    focus_area: '',
    max_members: 50,
    is_private: false,
    requires_approval: false,
    start_date: undefined as Date | undefined,
    end_date: undefined as Date | undefined,
    meeting_schedule: '',
  });

  const groupTypes = [
    { value: 'cohort', label: 'Cohort' },
    { value: 'study_group', label: 'Study Group' },
    { value: 'project_team', label: 'Project Team' },
    { value: 'networking', label: 'Networking Group' },
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      group_type: '' as MentorshipGroup['group_type'] | '',
      focus_area: '',
      max_members: 50,
      is_private: false,
      requires_approval: false,
      start_date: undefined,
      end_date: undefined,
      meeting_schedule: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.group_type || !formData.focus_area) {
      return;
    }

    const group = await createGroup({
      name: formData.name,
      description: formData.description || undefined,
      group_type: formData.group_type as MentorshipGroup['group_type'],
      focus_area: formData.focus_area,
      max_members: formData.max_members,
      is_private: formData.is_private,
      requires_approval: formData.requires_approval,
      start_date: formData.start_date?.toISOString(),
      end_date: formData.end_date?.toISOString(),
      meeting_schedule: formData.meeting_schedule || undefined,
    });

    if (group) {
      resetForm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      onOpenChange(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Mentorship Group</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Group Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., React Developers Cohort"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Group Type *</Label>
              <Select
                value={formData.group_type}
                onValueChange={(value: MentorshipGroup['group_type']) => 
                  setFormData(prev => ({ ...prev, group_type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select group type" />
                </SelectTrigger>
                <SelectContent>
                  {groupTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the purpose and goals of this group..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="focus_area">Focus Area *</Label>
              <Input
                id="focus_area"
                value={formData.focus_area}
                onChange={(e) => setFormData(prev => ({ ...prev, focus_area: e.target.value }))}
                placeholder="e.g., Web Development, Career Transition"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_members">Max Members</Label>
              <Input
                id="max_members"
                type="number"
                min="1"
                max="200"
                value={formData.max_members}
                onChange={(e) => setFormData(prev => ({ ...prev, max_members: parseInt(e.target.value) || 50 }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.start_date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.start_date ? format(formData.start_date, 'PPP') : 'Select start date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.start_date}
                    onSelect={(date) => setFormData(prev => ({ ...prev, start_date: date }))}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.end_date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.end_date ? format(formData.end_date, 'PPP') : 'Select end date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.end_date}
                    onSelect={(date) => setFormData(prev => ({ ...prev, end_date: date }))}
                    disabled={(date) => date < new Date() || (formData.start_date && date < formData.start_date)}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="meeting_schedule">Meeting Schedule</Label>
            <Input
              id="meeting_schedule"
              value={formData.meeting_schedule}
              onChange={(e) => setFormData(prev => ({ ...prev, meeting_schedule: e.target.value }))}
              placeholder="e.g., Every Tuesday 7PM EST, Weekly on Saturdays"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="is_private">Private Group</Label>
                <p className="text-sm text-muted-foreground">
                  Only members can see this group and its activities
                </p>
              </div>
              <Switch
                id="is_private"
                checked={formData.is_private}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, is_private: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="requires_approval">Require Approval</Label>
                <p className="text-sm text-muted-foreground">
                  New members must be approved before joining
                </p>
              </div>
              <Switch
                id="requires_approval"
                checked={formData.requires_approval}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, requires_approval: checked }))
                }
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Creating...' : 'Create Group'}
            </Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
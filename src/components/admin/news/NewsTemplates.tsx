import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Megaphone, Rocket, Calendar, Palette, Lightbulb } from 'lucide-react';

export interface NewsTemplate {
  id: string;
  name: string;
  type: string;
  icon: React.ReactNode;
  prompt: string;
  description: string;
}

export const NEWS_TEMPLATES: NewsTemplate[] = [
  {
    id: 'product-update',
    name: 'Product Update',
    type: 'Product Update',
    icon: <Rocket className="h-5 w-5" />,
    prompt: 'Write a product update announcement about: ',
    description: 'New features, improvements, bug fixes'
  },
  {
    id: 'press-release',
    name: 'Press Release',
    type: 'Press Release',
    icon: <Megaphone className="h-5 w-5" />,
    prompt: 'Write a professional press release about: ',
    description: 'Major announcements, partnerships, milestones'
  },
  {
    id: 'event',
    name: 'Event Announcement',
    type: 'Event',
    icon: <Calendar className="h-5 w-5" />,
    prompt: 'Write an event announcement for: ',
    description: 'Webinars, workshops, meetups'
  },
  {
    id: 'design-update',
    name: 'Design Update',
    type: 'Design Update',
    icon: <Palette className="h-5 w-5" />,
    prompt: 'Write a design update announcement about: ',
    description: 'UI/UX changes, rebrands, visual updates'
  },
  {
    id: 'platform-insight',
    name: 'Platform Insight',
    type: 'Platform Insight',
    icon: <Lightbulb className="h-5 w-5" />,
    prompt: 'Write an insightful article about: ',
    description: 'Tips, best practices, industry insights'
  },
];

interface NewsTemplatesProps {
  onSelect: (template: NewsTemplate) => void;
}

export const NewsTemplates = ({ onSelect }: NewsTemplatesProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {NEWS_TEMPLATES.map((template) => (
        <Card 
          key={template.id}
          className="cursor-pointer hover:border-primary/50 hover:shadow-md transition-all group"
          onClick={() => onSelect(template)}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                {template.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground">{template.name}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{template.description}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

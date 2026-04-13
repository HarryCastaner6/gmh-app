import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, Eye, FileEdit } from "lucide-react";

type EditStatus = 'draft' | 'in_review' | 'ready_to_publish';

interface DraftStatusBadgeProps {
  status: EditStatus;
  isPublished?: boolean;
}

const statusConfig: Record<EditStatus | 'published', { label: string; variant: "default" | "secondary" | "outline" | "destructive"; icon: React.ReactNode }> = {
  draft: {
    label: 'Draft',
    variant: 'secondary',
    icon: <FileEdit className="h-3 w-3" />,
  },
  in_review: {
    label: 'In Review',
    variant: 'outline',
    icon: <Eye className="h-3 w-3" />,
  },
  ready_to_publish: {
    label: 'Ready',
    variant: 'default',
    icon: <CheckCircle className="h-3 w-3" />,
  },
  published: {
    label: 'Published',
    variant: 'default',
    icon: <CheckCircle className="h-3 w-3" />,
  },
};

export const DraftStatusBadge = ({ status, isPublished }: DraftStatusBadgeProps) => {
  const displayStatus = isPublished ? 'published' : status;
  const config = statusConfig[displayStatus] || statusConfig.draft;

  return (
    <Badge variant={config.variant} className="flex items-center gap-1">
      {config.icon}
      {config.label}
    </Badge>
  );
};

import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Calendar, ArrowRight } from "lucide-react";
import { format } from "date-fns";

interface NewsCardProps {
  title: string;
  slug: string;
  date: string;
  type: string;
  summary?: string | null;
  tags?: string[];
  featured_image?: string | null;
}

// FYM Brand Colors for news type badges
const typeColors: Record<string, string> = {
  'Product Update': 'bg-[hsl(223,91%,18%)]/15 text-[hsl(223,91%,18%)] border-[hsl(223,91%,18%)]/30',
  'Press Release': 'bg-[hsl(43,81%,53%)]/20 text-[hsl(40,62%,41%)] border-[hsl(43,81%,53%)]/40',
  'Event': 'bg-[hsl(221,86%,53%)]/15 text-[hsl(221,86%,53%)] border-[hsl(221,86%,53%)]/30',
  'Design Update': 'bg-[hsl(205,78%,60%)]/15 text-[hsl(219,89%,36%)] border-[hsl(205,78%,60%)]/30',
  'Platform Insight': 'bg-[hsl(40,62%,41%)]/15 text-[hsl(40,62%,41%)] border-[hsl(40,62%,41%)]/30',
};

export const NewsCard = ({ title, slug, date, type, summary, tags, featured_image }: NewsCardProps) => {
  return (
    <Link to={`/news/${slug}`} className="block group">
      <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-[hsl(43,81%,53%)]/30 transition-all duration-300 hover:shadow-lg hover:shadow-[hsl(43,81%,53%)]/5 overflow-hidden">
        {featured_image && (
          <div className="aspect-video w-full overflow-hidden">
            <img 
              src={featured_image} 
              alt={title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3 mb-3">
            <Badge 
              variant="outline" 
              className={`text-xs font-medium ${typeColors[type] || 'bg-muted text-muted-foreground'}`}
            >
              {type}
            </Badge>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>{format(new Date(date), 'MMM d, yyyy')}</span>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {title}
          </h3>
        </CardHeader>
        <CardContent className="pt-0">
          {summary && (
            <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
              {summary}
            </p>
          )}
          
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
          
          <div className="flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
            <span>Read more</span>
            <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

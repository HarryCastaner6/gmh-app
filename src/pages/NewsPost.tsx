import { useParams, useNavigate, Link } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { useNewsPost } from "@/hooks/useNewsPosts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, ArrowLeft, Share2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

// FYM Brand Colors for news type badges
const typeColors: Record<string, string> = {
  'Product Update': 'bg-[hsl(223,91%,18%)]/15 text-[hsl(223,91%,18%)] border-[hsl(223,91%,18%)]/30',
  'Press Release': 'bg-[hsl(43,81%,53%)]/20 text-[hsl(40,62%,41%)] border-[hsl(43,81%,53%)]/40',
  'Event': 'bg-[hsl(221,86%,53%)]/15 text-[hsl(221,86%,53%)] border-[hsl(221,86%,53%)]/30',
  'Design Update': 'bg-[hsl(205,78%,60%)]/15 text-[hsl(219,89%,36%)] border-[hsl(205,78%,60%)]/30',
  'Platform Insight': 'bg-[hsl(40,62%,41%)]/15 text-[hsl(40,62%,41%)] border-[hsl(40,62%,41%)]/30',
};

// Simple markdown-like renderer for the body content
const renderBody = (body: string) => {
  const lines = body.split('\n');
  const elements: JSX.Element[] = [];
  let listItems: string[] = [];
  let inList = false;
  
  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="list-disc list-inside space-y-2 mb-6 text-muted-foreground">
          {listItems.map((item, i) => (
            <li key={i} className="pl-2">{item}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
    inList = false;
  };
  
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={index} className="text-2xl font-bold text-foreground mt-8 mb-4">
          {trimmed.replace('## ', '')}
        </h2>
      );
    } else if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={index} className="text-xl font-semibold text-foreground mt-6 mb-3">
          {trimmed.replace('### ', '')}
        </h3>
      );
    } else if (trimmed.startsWith('- **')) {
      inList = true;
      // Bold list item
      const match = trimmed.match(/- \*\*(.+?)\*\*:?\s*(.*)/);
      if (match) {
        listItems.push(`${match[1]}: ${match[2]}`);
      } else {
        listItems.push(trimmed.replace('- ', ''));
      }
    } else if (trimmed.startsWith('- ')) {
      inList = true;
      listItems.push(trimmed.replace('- ', ''));
    } else if (trimmed === '') {
      flushList();
    } else if (trimmed) {
      flushList();
      // Handle inline bold and links
      let processed = trimmed
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');
      
      elements.push(
        <p 
          key={index} 
          className="text-muted-foreground mb-4 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: processed }}
        />
      );
    }
  });
  
  flushList();
  return elements;
};

const NewsPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { post, loading, error } = useNewsPost(slug || '');

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.title,
          text: post?.summary || undefined,
          url,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-32 md:pt-36">
          <div className="flex items-center justify-center py-32">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </main>
        <FooterSection />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-32 md:pt-36">
          <div className="container mx-auto px-4 py-32 text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Article Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The news article you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => navigate('/news')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to News
            </Button>
          </div>
        </main>
        <FooterSection />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-32 md:pt-36">
        {/* Article Header */}
        <article className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Back Link */}
          <Link 
            to="/news" 
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to News
          </Link>

          {/* Meta Info */}
          <div className="flex items-center flex-wrap gap-4 mb-6">
            <Badge 
              variant="outline" 
              className={`${typeColors[post.type] || 'bg-muted text-muted-foreground'}`}
            >
              {post.type}
            </Badge>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(post.date), 'MMMM d, yyyy')}</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleShare}
              className="ml-auto"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 tracking-tight">
            {post.title}
          </h1>

          {/* Summary */}
          {post.summary && (
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed border-l-4 border-primary/30 pl-4">
              {post.summary}
            </p>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1 rounded-full bg-muted/50 text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Featured Image */}
          {post.featured_image && (
            <div className="mb-8 rounded-xl overflow-hidden border border-border">
              <img 
                src={post.featured_image} 
                alt={post.title} 
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {/* Divider */}
          <hr className="border-border mb-8" />

          {/* Body Content */}
          <div className="prose prose-lg max-w-none">
            {renderBody(post.body)}
          </div>

          {/* Footer CTA */}
          <div className="mt-12 pt-8 border-t border-border">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <p className="text-muted-foreground">
                Have thoughts on this update?
              </p>
              <Button variant="outline" onClick={() => navigate('/help')}>
                Share Feedback
              </Button>
            </div>
          </div>
        </article>
      </main>

      <FooterSection />
    </div>
  );
};

export default NewsPost;

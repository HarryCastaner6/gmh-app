import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { NewsCard } from "@/components/news/NewsCard";
import { NewsTypeFilter } from "@/components/news/NewsTypeFilter";
import { NewsEmptyState } from "@/components/news/NewsEmptyState";
import { useNewsPosts } from "@/hooks/useNewsPosts";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Loader2, Newspaper, Settings } from "lucide-react";

const News = () => {
  const { posts, loading, error } = useNewsPosts();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }
      
      const { data } = await supabase.rpc('is_admin');
      setIsAdmin(data === true);
    };
    
    checkAdminStatus();
  }, [user]);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  // Get unique types from posts
  const availableTypes = useMemo(() => {
    const types = new Set(posts.map(post => post.type));
    return Array.from(types);
  }, [posts]);

  // Filter posts by selected type
  const filteredPosts = useMemo(() => {
    if (!selectedType) return posts;
    return posts.filter(post => post.type === selectedType);
  }, [posts, selectedType]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-32 md:pt-36">
        {/* Hero Section - Compact */}
        <section className="relative py-10 md:py-14 overflow-hidden">
          {/* Background Effects */}
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(223,91%,18%)]/5 via-transparent to-transparent" />
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3 tracking-tight">
                News & Updates
              </h1>
              
              <p className="text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
                Platform updates, design changes, and announcements from the Get Myself Help team.
              </p>
              
              {isAdmin && (
                <Button 
                  onClick={() => navigate('/admin/panel?tab=news')} 
                  className="mt-4"
                  variant="outline"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Manage News
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Filter Section */}
        {availableTypes.length > 0 && (
          <section className="container mx-auto px-4 pb-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Newspaper className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'update' : 'updates'}
                </span>
              </div>
              <NewsTypeFilter
                types={availableTypes}
                selectedType={selectedType}
                onTypeChange={setSelectedType}
              />
            </div>
          </section>
        )}

        {/* News Grid */}
        <section className="container mx-auto px-4 pb-20">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-destructive">Error loading news: {error}</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <NewsEmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <NewsCard
                  key={post.id}
                  title={post.title}
                  slug={post.slug}
                  date={post.date}
                  type={post.type}
                  summary={post.summary}
                  tags={post.tags}
                  featured_image={post.featured_image}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <FooterSection />
    </div>
  );
};

export default News;

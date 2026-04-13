import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles, Wand2, ArrowRight, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { NewsTemplates, NewsTemplate, NEWS_TEMPLATES } from './NewsTemplates';
import { Badge } from '@/components/ui/badge';

interface AINewsGeneratorProps {
  onGenerated: (data: {
    title: string;
    summary: string;
    body: string;
    tags: string;
    type: string;
  }) => void;
  onSkip: () => void;
}

/** Heuristic: text longer than ~200 words with multiple paragraphs is likely full article copy */
const looksLikeFullArticle = (text: string): boolean => {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const wordCount = trimmed.split(/\s+/).length;
  const paragraphs = trimmed.split(/\n\s*\n/).filter(Boolean).length;
  return wordCount > 200 && paragraphs >= 3;
};

/** Extract a title from the first non-empty line of pasted copy */
const extractTitle = (text: string): string => {
  const firstLine = text.trim().split('\n').find(l => l.trim().length > 0) || '';
  // If first line is short enough, use it as title
  if (firstLine.length <= 120) return firstLine.trim();
  return '';
};

/** Build a simple summary from the first paragraph */
const extractSummary = (text: string): string => {
  const paragraphs = text.trim().split(/\n\s*\n/).filter(Boolean);
  if (paragraphs.length >= 2) {
    const summary = paragraphs[1].trim();
    return summary.length > 300 ? summary.substring(0, 297) + '...' : summary;
  }
  return '';
};

export const AINewsGenerator = ({ onGenerated, onSkip }: AINewsGeneratorProps) => {
  const [step, setStep] = useState<'template' | 'describe'>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<NewsTemplate | null>(null);
  const [description, setDescription] = useState('');
  const [generating, setGenerating] = useState(false);

  const isFullArticle = useMemo(() => looksLikeFullArticle(description), [description]);

  const handleTemplateSelect = (template: NewsTemplate) => {
    setSelectedTemplate(template);
    setStep('describe');
  };

  const handleUseCopyDirectly = () => {
    const text = description.trim();
    const title = extractTitle(text);
    const summary = extractSummary(text);
    
    // Remove the title line from body if we extracted it
    let body = text;
    if (title) {
      body = text.substring(text.indexOf('\n') + 1).trim();
    }

    onGenerated({
      title: title || 'Untitled Article',
      summary,
      body,
      tags: '',
      type: selectedTemplate?.type || 'Platform Insight',
    });
    toast.success("Your article has been added! You can edit it in the form below.");
  };

  const handleGenerate = async () => {
    if (!description.trim()) {
      toast.error("Please describe what you want to write about");
      return;
    }

    setGenerating(true);
    try {
      const fullPrompt = selectedTemplate 
        ? `${selectedTemplate.prompt}${description}. This should be a ${selectedTemplate.type} style post.`
        : description;

      const { data, error } = await supabase.functions.invoke('scout-news-assist', {
        body: { prompt: fullPrompt, type: 'full' }
      });

      if (error) throw error;

      const content = data.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        onGenerated({
          title: parsed.title || '',
          summary: parsed.summary || '',
          body: parsed.body || '',
          tags: parsed.tags || '',
          type: selectedTemplate?.type || parsed.type || 'Product Update',
        });
        toast.success("Content generated! Review and edit as needed.");
      } else {
        throw new Error("Failed to parse AI response");
      }
    } catch (err: any) {
      console.error("AI generation error:", err);
      toast.error(err.message || "Failed to generate content");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 rounded-xl p-6 border border-primary/20">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-lg text-foreground">Scout AI Writer</h3>
          <p className="text-sm text-muted-foreground">
            {step === 'template' 
              ? "Pick a template to get started quickly"
              : "Describe what you want to announce, or paste your finished article"}
          </p>
        </div>
      </div>

      {step === 'template' && (
        <>
          <NewsTemplates onSelect={handleTemplateSelect} />
          
          <div className="flex items-center gap-4 mt-6">
            <div className="flex-1 border-t border-border" />
            <span className="text-sm text-muted-foreground">or</span>
            <div className="flex-1 border-t border-border" />
          </div>

          <div className="flex justify-center gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedTemplate(null);
                setStep('describe');
              }}
            >
              <Wand2 className="h-4 w-4 mr-2" />
              Start from scratch with AI
            </Button>
            <Button
              variant="ghost"
              onClick={onSkip}
            >
              Write manually
            </Button>
          </div>
        </>
      )}

      {step === 'describe' && (
        <>
          {selectedTemplate && (
            <div className="mb-4">
              <Badge variant="secondary" className="gap-1">
                {selectedTemplate.icon}
                {selectedTemplate.name}
              </Badge>
              <Button
                variant="link"
                size="sm"
                onClick={() => setStep('template')}
                className="ml-2 text-muted-foreground"
              >
                Change template
              </Button>
            </div>
          )}

          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              selectedTemplate
                ? `e.g., ${selectedTemplate.id === 'product-update' 
                    ? "We just launched a new mentor matching feature that uses AI to connect people with the perfect mentor based on their goals..."
                    : selectedTemplate.id === 'event'
                    ? "Our upcoming virtual workshop on leadership skills, happening next Thursday at 3 PM EST..."
                    : "Describe your announcement here..."}`
                : "Describe what you want to announce — or paste your finished article directly and click 'Use My Copy'..."
            }
            rows={4}
            className="mb-4"
          />

          {/* Smart detection banner when full article is detected */}
          {isFullArticle && (
            <div className="mb-4 p-3 bg-accent/50 border border-accent rounded-lg">
              <div className="flex items-start gap-2">
                <FileText className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    It looks like you've pasted a full article!
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    You can use your copy exactly as-is, or let AI rewrite it for you.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {isFullArticle && (
              <Button
                onClick={handleUseCopyDirectly}
                variant="default"
                className="flex-1"
                disabled={generating}
              >
                <FileText className="h-4 w-4 mr-2" />
                Use My Copy
              </Button>
            )}
            <Button
              onClick={handleGenerate}
              disabled={generating || !description.trim()}
              variant={isFullArticle ? "outline" : "default"}
              className="flex-1"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isFullArticle ? 'Rewrite with AI' : 'Generate Article'}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                if (selectedTemplate) {
                  setStep('template');
                  setSelectedTemplate(null);
                } else {
                  onSkip();
                }
              }}
              disabled={generating}
            >
              Back
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, MessageSquarePlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface WriteTestimonialProps {
  mentorId: string;
  mentorName: string;
}

export function WriteTestimonialButton({ mentorId, mentorName }: WriteTestimonialProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user || !text.trim()) return;
    setSubmitting(true);

    try {
      const { error } = await supabase
        .from('mentor_testimonials')
        .insert({
          mentor_id: mentorId,
          author_id: user.id,
          author_name: authorName.trim() || 'Anonymous',
          title: title.trim() || null,
          text: text.trim(),
          rating,
          is_approved: false,
        });

      if (error) throw error;

      toast.success('Thank you! Your testimonial has been submitted for review.');
      setOpen(false);
      setTitle('');
      setText('');
      setRating(5);
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit testimonial');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <MessageSquarePlus className="w-4 h-4" />
        Write a Testimonial
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Write a Testimonial for {mentorName}</DialogTitle>
            <DialogDescription>
              Share your experience. Your testimonial will be visible after review.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label>Your Name</Label>
              <Input
                placeholder="How you'd like to be credited"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
            </div>

            <div>
              <Label>Rating</Label>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= rating
                          ? 'text-gmh-amber fill-gmh-amber'
                          : 'text-muted-foreground'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Title (optional)</Label>
              <Input
                placeholder="e.g., Life-changing mentorship"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <Label>Your Experience</Label>
              <Textarea
                placeholder="Share how this mentor helped you..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
              />
            </div>

            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={!text.trim() || submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Testimonial'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

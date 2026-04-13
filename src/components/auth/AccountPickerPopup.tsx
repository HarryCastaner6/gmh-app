import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Users, ArrowRight, Loader2 } from 'lucide-react';

interface LinkedProfile {
  user_id: string;
  label: string | null;
  profile?: {
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
    is_mentor: boolean;
  };
}

export function AccountPickerPopup() {
  const { user, session } = useAuth();
  const [open, setOpen] = useState(false);
  const [linkedProfiles, setLinkedProfiles] = useState<LinkedProfile[]>([]);
  const [switching, setSwitching] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const checkLinkedAccounts = useCallback(async () => {
    if (!user || checked) return;
    setChecked(true);

    try {
      // Check if user has linked accounts
      const { data: links, error } = await supabase
        .from('linked_accounts')
        .select('*');

      if (error || !links || links.length <= 1) return;

      // Fetch profile info for each linked account
      const profiles: LinkedProfile[] = [];
      for (const link of links) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email, avatar_url, is_mentor')
          .eq('id', link.user_id)
          .single();

        profiles.push({
          user_id: link.user_id,
          label: link.label,
          profile: profile || undefined,
        });
      }

      setLinkedProfiles(profiles);
      setOpen(true);
    } catch (err) {
      console.error('Error checking linked accounts:', err);
    }
  }, [user, checked]);

  useEffect(() => {
    if (user && !checked) {
      // Small delay to let auth settle
      const timer = setTimeout(checkLinkedAccounts, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, checked, checkLinkedAccounts]);

  const handleSelectAccount = async (targetUserId: string) => {
    if (targetUserId === user?.id) {
      setOpen(false);
      return;
    }

    setSwitching(targetUserId);

    try {
      const { data, error } = await supabase.functions.invoke('switch-account', {
        body: { target_user_id: targetUserId },
      });

      if (error) throw error;

      if (data?.same) {
        setOpen(false);
        return;
      }

      if (data?.session) {
        // Set the new session
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        toast.success('Switched account successfully');
        setOpen(false);
        // Reload to refresh all state
        window.location.reload();
      } else {
        throw new Error(data?.error || 'Failed to switch account');
      }
    } catch (err: any) {
      console.error('Switch account error:', err);
      toast.error(err.message || 'Failed to switch account');
    } finally {
      setSwitching(null);
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (!open || linkedProfiles.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Choose Account
          </DialogTitle>
          <DialogDescription>
            You have multiple linked accounts. Select which one to use.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          {linkedProfiles.map((lp) => {
            const isCurrent = lp.user_id === user?.id;
            const isLoading = switching === lp.user_id;

            return (
              <button
                key={lp.user_id}
                onClick={() => handleSelectAccount(lp.user_id)}
                disabled={!!switching}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${
                  isCurrent
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/50 hover:bg-accent/50'
                } ${switching && !isLoading ? 'opacity-50' : ''}`}
              >
                <Avatar className="h-12 w-12 shrink-0">
                  <AvatarImage src={lp.profile?.avatar_url || ''} />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {getInitials(lp.profile?.full_name)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground truncate">
                    {lp.profile?.full_name || 'Unknown User'}
                  </div>
                  <div className="text-sm text-muted-foreground truncate">
                    {lp.profile?.email}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {lp.label && (
                      <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
                        {lp.label}
                      </span>
                    )}
                    {lp.profile?.is_mentor && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        Mentor
                      </span>
                    )}
                    {isCurrent && (
                      <span className="text-xs bg-green-500/10 text-green-600 px-2 py-0.5 rounded-full">
                        Current
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  ) : !isCurrent ? (
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-2">
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => setOpen(false)}
            disabled={!!switching}
          >
            Continue with current account
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

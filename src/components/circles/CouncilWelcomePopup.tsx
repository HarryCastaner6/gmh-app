import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle2, Users, MessageSquare, Calendar, BarChart3, Megaphone, Pin } from 'lucide-react';

interface CouncilWelcomePopupProps {
  open: boolean;
  onClose: () => void;
  memberName: string;
  circleName: string;
  permissions: {
    canApproveMembers: boolean;
    canRemoveMembers: boolean;
    canPinPosts: boolean;
    canModerateContent: boolean;
    canSendAnnouncements: boolean;
    canViewAnalytics: boolean;
    canManageEvents: boolean;
  };
}

export function CouncilWelcomePopup({ 
  open, 
  onClose, 
  memberName, 
  circleName,
  permissions 
}: CouncilWelcomePopupProps) {
  const activePermissions = [
    { key: 'canApproveMembers', label: 'Approve Members', icon: Users, enabled: permissions.canApproveMembers },
    { key: 'canRemoveMembers', label: 'Remove Members', icon: Users, enabled: permissions.canRemoveMembers },
    { key: 'canPinPosts', label: 'Pin Posts', icon: Pin, enabled: permissions.canPinPosts },
    { key: 'canModerateContent', label: 'Moderate Content', icon: MessageSquare, enabled: permissions.canModerateContent },
    { key: 'canSendAnnouncements', label: 'Send Announcements', icon: Megaphone, enabled: permissions.canSendAnnouncements },
    { key: 'canViewAnalytics', label: 'View Analytics', icon: BarChart3, enabled: permissions.canViewAnalytics },
    { key: 'canManageEvents', label: 'Manage Events', icon: Calendar, enabled: permissions.canManageEvents },
  ].filter(p => p.enabled);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-xl">
            Welcome, Council Member {memberName}! 🎉
          </DialogTitle>
          <DialogDescription className="text-base">
            You've been granted council privileges in <strong>{circleName}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground text-center">
            As a council member, you have special permissions to help manage this circle:
          </p>
          
          {activePermissions.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {activePermissions.map((perm) => (
                <div 
                  key={perm.key} 
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
                >
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm font-medium">{perm.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-center text-muted-foreground italic">
              Your permissions are being configured by the circle guide.
            </p>
          )}
        </div>

        <div className="flex justify-center">
          <Button onClick={onClose} className="w-full sm:w-auto">
            Got it, let's go!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

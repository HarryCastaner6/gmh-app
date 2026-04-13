import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';

const DRAFT_KEY = 'profile_completion_draft';
const DRAFT_TIMESTAMP_KEY = 'profile_completion_draft_timestamp';
const DRAFT_EXPIRY_DAYS = 7;

export interface ProfileCompletionDraft {
  bio: string;
  industry: string;
  career_level: string;
  goals: string;
  interests: string[];
  preferences: Record<string, unknown>;
  avatar_url?: string;
  currentStep?: number;
}

const initialDraft: ProfileCompletionDraft = {
  bio: '',
  industry: '',
  career_level: '',
  goals: '',
  interests: [],
  preferences: {},
  currentStep: 1,
};

export function useProfileCompletionDraft() {
  const { user } = useAuth();
  const [hasDraft, setHasDraft] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const getDraftKey = useCallback(() => {
    return user ? `${DRAFT_KEY}_${user.id}` : DRAFT_KEY;
  }, [user]);

  const getTimestampKey = useCallback(() => {
    return user ? `${DRAFT_TIMESTAMP_KEY}_${user.id}` : DRAFT_TIMESTAMP_KEY;
  }, [user]);

  // Load draft from localStorage
  const loadDraft = useCallback((): ProfileCompletionDraft | null => {
    try {
      const savedDraft = localStorage.getItem(getDraftKey());
      const savedTimestamp = localStorage.getItem(getTimestampKey());

      if (savedDraft && savedTimestamp) {
        const timestamp = new Date(savedTimestamp);
        const now = new Date();
        const daysDiff = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60 * 24);

        if (daysDiff < DRAFT_EXPIRY_DAYS) {
          const parsed = JSON.parse(savedDraft);
          setHasDraft(true);
          setLastSaved(timestamp);
          return parsed;
        } else {
          clearDraft();
        }
      }
    } catch (e) {
      console.error('Failed to load profile draft:', e);
    }
    return null;
  }, [getDraftKey, getTimestampKey]);

  // Save draft to localStorage
  const saveDraft = useCallback((data: Partial<ProfileCompletionDraft>) => {
    setIsSaving(true);
    try {
      const existingDraft = localStorage.getItem(getDraftKey());
      const currentData = existingDraft ? JSON.parse(existingDraft) : initialDraft;
      const mergedData = { ...currentData, ...data };

      localStorage.setItem(getDraftKey(), JSON.stringify(mergedData));
      localStorage.setItem(getTimestampKey(), new Date().toISOString());
      setHasDraft(true);
      setLastSaved(new Date());
    } catch (e) {
      console.error('Failed to save profile draft:', e);
    } finally {
      setTimeout(() => setIsSaving(false), 300);
    }
  }, [getDraftKey, getTimestampKey]);

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    localStorage.removeItem(getDraftKey());
    localStorage.removeItem(getTimestampKey());
    setHasDraft(false);
    setLastSaved(null);
  }, [getDraftKey, getTimestampKey]);

  // Check for existing draft on mount
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setHasDraft(true);
    }
  }, [loadDraft]);

  return {
    loadDraft,
    saveDraft,
    clearDraft,
    hasDraft,
    lastSaved,
    isSaving,
    initialDraft,
  };
}

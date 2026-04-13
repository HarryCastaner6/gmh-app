import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';

const DRAFT_KEY = 'circle_creation_draft';
const DRAFT_TIMESTAMP_KEY = 'circle_creation_draft_timestamp';
const DRAFT_EXPIRY_DAYS = 7;

export interface LuminaConversationState {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  step: number;
  extractedData: any | null;
  currentOptions: string[] | null;
  showPreview: boolean;
}

export interface CircleCreationDraft {
  name: string;
  shortDescription: string;
  description: string;
  topic: string;
  targetAudience: string;
  coverImageUrl: string;
  visibility: "public" | "private" | "unlisted";
  tier: "community" | "starter" | "pro";
  pricingModel: "free" | "one_time" | "subscription";
  priceCents: number;
  billingPeriod: "monthly" | "yearly" | "weekly";
  currency: string;
  maxMembers: number;
  requiresApproval: boolean;
  welcomeMessage: string;
  featuresEnabled: {
    home: boolean;
    conversation: boolean;
    forum: boolean;
    ask: boolean;
    learn: boolean;
    meet: boolean;
    members: boolean;
    mentor: boolean;
    scout: boolean;
  };
  currentStep?: string;
  wizardMode?: "lumina" | "manual";
  luminaConversation?: LuminaConversationState;
}

const initialDraft: CircleCreationDraft = {
  name: "",
  shortDescription: "",
  description: "",
  topic: "",
  targetAudience: "",
  coverImageUrl: "",
  visibility: "public",
  tier: "community",
  pricingModel: "free",
  priceCents: 0,
  billingPeriod: "monthly",
  currency: "usd",
  maxMembers: 0,
  requiresApproval: false,
  welcomeMessage: "",
  featuresEnabled: {
    home: true,
    conversation: true,
    forum: true,
    ask: true,
    learn: true,
    meet: true,
    members: true,
    mentor: true,
    scout: true,
  },
  currentStep: "stripe-setup",
  wizardMode: "lumina",
};

export function useCircleCreationDraft() {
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
  const loadDraft = useCallback((): CircleCreationDraft | null => {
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
      console.error('Failed to load circle draft:', e);
    }
    return null;
  }, [getDraftKey, getTimestampKey]);

  // Save draft to localStorage
  const saveDraft = useCallback((data: Partial<CircleCreationDraft>) => {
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
      console.error('Failed to save circle draft:', e);
    } finally {
      // Add small delay for visual feedback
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

import { useState, useEffect, useCallback } from 'react';

export interface MentorApplicationData {
  // Step 1: Account (only for unauthenticated users)
  email: string;
  password: string;
  confirmPassword: string;
  
  // Step 2: Basic Info
  full_name: string;
  linkedin_url: string;
  company: string;
  job_title: string;
  years_of_experience: number;
  
  // Step 3: Expertise & Bio
  expertise_areas: string[];
  bio: string;
  achievements: string;
  
  // Step 4: Mentorship Details
  why_mentor: string;
  availability: string;
  mentorship_approach: string;
  
  // Step 5: Portfolio (optional)
  portfolio_url: string;
  video_intro_url: string;
  certifications: string;
}

const DRAFT_KEY = 'mentor_application_draft';
const DRAFT_TIMESTAMP_KEY = 'mentor_application_draft_timestamp';
const DRAFT_EXPIRY_DAYS = 7;

const initialData: MentorApplicationData = {
  email: '',
  password: '',
  confirmPassword: '',
  full_name: '',
  linkedin_url: '',
  company: '',
  job_title: '',
  years_of_experience: 0,
  expertise_areas: [],
  bio: '',
  achievements: '',
  why_mentor: '',
  availability: '',
  mentorship_approach: '',
  portfolio_url: '',
  video_intro_url: '',
  certifications: '',
};

export function useMentorApplicationDraft() {
  const [formData, setFormData] = useState<MentorApplicationData>(initialData);
  const [currentStep, setCurrentStep] = useState(1);
  const [hasDraft, setHasDraft] = useState(false);

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    const savedTimestamp = localStorage.getItem(DRAFT_TIMESTAMP_KEY);
    
    if (savedDraft && savedTimestamp) {
      const timestamp = new Date(savedTimestamp);
      const now = new Date();
      const daysDiff = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60 * 24);
      
      // Only load if draft is less than 7 days old
      if (daysDiff < DRAFT_EXPIRY_DAYS) {
        try {
          const parsed = JSON.parse(savedDraft);
          // Don't restore password fields for security
          setFormData({
            ...parsed.data,
            password: '',
            confirmPassword: '',
          });
          setCurrentStep(parsed.step || 1);
          setHasDraft(true);
        } catch (e) {
          console.error('Failed to parse draft:', e);
          clearDraft();
        }
      } else {
        clearDraft();
      }
    }
  }, []);

  // Save draft to localStorage whenever data changes
  const saveDraft = useCallback((data: MentorApplicationData, step: number) => {
    // Don't save password fields
    const safeData = {
      ...data,
      password: '',
      confirmPassword: '',
    };
    
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ data: safeData, step }));
    localStorage.setItem(DRAFT_TIMESTAMP_KEY, new Date().toISOString());
    setHasDraft(true);
  }, []);

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(DRAFT_TIMESTAMP_KEY);
    setHasDraft(false);
  }, []);

  // Update form data and save draft
  const updateFormData = useCallback((updates: Partial<MentorApplicationData>) => {
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      saveDraft(newData, currentStep);
      return newData;
    });
  }, [currentStep, saveDraft]);

  // Update step and save draft
  const updateStep = useCallback((step: number) => {
    setCurrentStep(step);
    saveDraft(formData, step);
  }, [formData, saveDraft]);

  // Reset form to initial state
  const resetForm = useCallback(() => {
    setFormData(initialData);
    setCurrentStep(1);
    clearDraft();
  }, [clearDraft]);

  // Calculate application score based on form data
  const calculateScore = useCallback((): { score: number; breakdown: Record<string, number> } => {
    const breakdown: Record<string, number> = {
      experience: 0,
      bio_quality: 0,
      linkedin: 0,
      expertise_match: 0,
      portfolio: 0,
    };

    // Experience score (max 25 points)
    if (formData.years_of_experience >= 15) {
      breakdown.experience = 25;
    } else if (formData.years_of_experience >= 10) {
      breakdown.experience = 20;
    } else if (formData.years_of_experience >= 5) {
      breakdown.experience = 15;
    } else if (formData.years_of_experience >= 3) {
      breakdown.experience = 10;
    } else {
      breakdown.experience = 5;
    }

    // Bio quality score (max 25 points)
    const bioLength = formData.bio.length;
    if (bioLength >= 500) {
      breakdown.bio_quality = 25;
    } else if (bioLength >= 300) {
      breakdown.bio_quality = 20;
    } else if (bioLength >= 150) {
      breakdown.bio_quality = 15;
    } else if (bioLength >= 100) {
      breakdown.bio_quality = 10;
    }

    // LinkedIn presence (max 15 points)
    if (formData.linkedin_url && formData.linkedin_url.includes('linkedin.com')) {
      breakdown.linkedin = 15;
    }

    // Expertise match (max 20 points)
    const expertiseCount = formData.expertise_areas.length;
    if (expertiseCount >= 5) {
      breakdown.expertise_match = 20;
    } else if (expertiseCount >= 3) {
      breakdown.expertise_match = 15;
    } else if (expertiseCount >= 2) {
      breakdown.expertise_match = 10;
    }

    // Portfolio/achievements (max 15 points)
    if (formData.portfolio_url || formData.video_intro_url) {
      breakdown.portfolio += 10;
    }
    if (formData.certifications && formData.certifications.length > 20) {
      breakdown.portfolio += 5;
    }

    const score = Object.values(breakdown).reduce((sum, val) => sum + val, 0);
    
    return { score, breakdown };
  }, [formData]);

  return {
    formData,
    setFormData,
    updateFormData,
    currentStep,
    setCurrentStep: updateStep,
    hasDraft,
    clearDraft,
    resetForm,
    calculateScore,
  };
}

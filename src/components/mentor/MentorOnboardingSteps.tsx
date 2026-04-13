import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ArrowRight, ArrowLeft, Check, User, Briefcase, Settings, Sparkles, Loader2, Plus, Lightbulb, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SocialLink {
  type: string;
  url: string;
}

interface MentorFormData {
  full_name: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: 'male' | 'female' | '';
  company: string;
  job_title: string;
  years_of_experience: string;
  expertise_areas: string[];
  linkedin_url: string;
  social_links: SocialLink[];
  bio: string;
  why_mentor: string;
  availability: string;
  mentorship_approach: string;
}

interface MentorOnboardingStepsProps {
  initialData?: Partial<MentorFormData>;
  userEmail?: string;
  isLoggedIn?: boolean;
  onComplete: (data: MentorFormData) => void;
  isSubmitting?: boolean;
}

const STEPS = [
  { id: 'identity', title: 'Mentor Identity', shortTitle: 'About You', icon: User },
  { id: 'experience', title: 'Experience', shortTitle: 'Experience', icon: Briefcase },
  { id: 'mentoring', title: 'Mentoring', shortTitle: 'Mentoring', icon: Settings },
];

const EXPERTISE_OPTIONS = [
  'Leadership',
  'Entrepreneurship',
  'Marketing',
  'Technology & Software',
  'Business Strategy',
  'Finance & Investment',
  'Design & Creative',
  'Healthcare',
  'Education',
  'Career Development',
  'Consulting',
  'Sales',
  'Product Management',
  'Data & Analytics',
  'Human Resources',
];

export function MentorOnboardingSteps({
  initialData,
  userEmail,
  isLoggedIn = false,
  onComplete,
  isSubmitting = false,
}: MentorOnboardingStepsProps) {
  const DRAFT_KEY = 'mentor_onboarding_draft';
  const DRAFT_STEP_KEY = 'mentor_onboarding_step';

  // Load saved draft from localStorage
  const loadSavedDraft = (): { formData: Partial<MentorFormData>; step: number } | null => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      const savedStep = localStorage.getItem(DRAFT_STEP_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        return { formData: parsed, step: savedStep ? parseInt(savedStep, 10) : 0 };
      }
    } catch (e) {
      console.error('Failed to load mentor onboarding draft:', e);
    }
    return null;
  };

  const savedDraft = useRef(loadSavedDraft());

  const [currentStep, setCurrentStepRaw] = useState(() => savedDraft.current?.step || 0);
  const [formData, setFormData] = useState<MentorFormData>(() => {
    const draft = savedDraft.current?.formData;
    return {
      full_name: draft?.full_name || initialData?.full_name || '',
      email: userEmail || draft?.email || initialData?.email || '',
      password: '',
      confirmPassword: '',
      gender: draft?.gender || initialData?.gender || '',
      company: draft?.company || initialData?.company || '',
      job_title: draft?.job_title || initialData?.job_title || '',
      years_of_experience: draft?.years_of_experience || initialData?.years_of_experience || '',
      expertise_areas: draft?.expertise_areas || initialData?.expertise_areas || [],
      linkedin_url: draft?.linkedin_url || initialData?.linkedin_url || '',
      social_links: draft?.social_links || initialData?.social_links || [{ type: '', url: '' }],
      bio: draft?.bio || initialData?.bio || '',
      why_mentor: draft?.why_mentor || initialData?.why_mentor || '',
      availability: draft?.availability || initialData?.availability || '3-5 hours/week',
      mentorship_approach: draft?.mentorship_approach || initialData?.mentorship_approach || '',
    };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showStyleSection, setShowStyleSection] = useState(false);
  const [customExpertise, setCustomExpertise] = useState('');

  // Save draft to localStorage whenever formData or step changes
  const saveDraft = useCallback((data: MentorFormData, step: number) => {
    try {
      const safeData = { ...data, password: '', confirmPassword: '' };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(safeData));
      localStorage.setItem(DRAFT_STEP_KEY, String(step));
    } catch (e) {
      console.error('Failed to save mentor onboarding draft:', e);
    }
  }, []);

  // Wrapper for setCurrentStep that also scrolls to top
  const setCurrentStep = useCallback((updater: number | ((prev: number) => number)) => {
    setCurrentStepRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return next;
    });
  }, []);

  // Auto-save on formData changes
  useEffect(() => {
    saveDraft(formData, currentStep);
  }, [formData, currentStep, saveDraft]);

  const updateField = (field: keyof MentorFormData, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleExpertise = (area: string) => {
    setFormData(prev => {
      const updated = prev.expertise_areas.includes(area)
        ? prev.expertise_areas.filter(a => a !== area)
        : prev.expertise_areas.length < 5
          ? [...prev.expertise_areas, area]
          : prev.expertise_areas;
      if (updated.length > 0) {
        setErrors(prevErrors => {
          const { expertise_areas, ...rest } = prevErrors;
          return rest;
        });
      }
      return { ...prev, expertise_areas: updated };
    });
  };

  const addCustomExpertise = () => {
    const trimmed = customExpertise.trim();
    if (trimmed && !formData.expertise_areas.includes(trimmed) && formData.expertise_areas.length < 5) {
      setFormData(prev => ({ ...prev, expertise_areas: [...prev.expertise_areas, trimmed] }));
      setCustomExpertise('');
      if (errors.expertise_areas) {
        setErrors(prev => {
          const { expertise_areas, ...rest } = prev;
          return rest;
        });
      }
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (!formData.full_name.trim()) newErrors.full_name = 'Name is required';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      if (!isLoggedIn) {
        if (!formData.password) {
          newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
          newErrors.password = 'Password must be at least 8 characters';
        }
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
      }
    }

    if (step === 1) {
      if (!formData.job_title.trim()) newErrors.job_title = 'Expertise headline is required';
      if (formData.expertise_areas.length === 0) newErrors.expertise_areas = 'Select at least one area';
    }

    if (step === 2) {
      if (!formData.bio.trim()) newErrors.bio = 'Bio is required';
      if (!formData.why_mentor.trim()) newErrors.why_mentor = 'Please tell us why you want to mentor';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < STEPS.length - 1) {
        setCurrentStep(prev => prev + 1);
      } else {
        // Clear draft on successful submission
        localStorage.removeItem(DRAFT_KEY);
        localStorage.removeItem(DRAFT_STEP_KEY);
        onComplete(formData);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  const nextStepHints = [
    'Next: Share your experience.',
    'Next: Define your mentoring services.',
    '',
  ];

  return (
    <Card className="border-border shadow-lg overflow-hidden bg-card">
      {/* Progress Header */}
      <div className="bg-muted/50 border-b border-border px-6 py-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gmh-slate" />
            <span className="font-bold text-foreground text-lg">Set Up Your Business Profile</span>
          </div>
          <span className="text-sm text-muted-foreground">
            {currentStep === STEPS.length - 1 ? (
              `Step ${currentStep + 1} of ${STEPS.length}`
            ) : (
              <span className="flex items-center gap-1">
                <span className="text-base">✨</span> Takes ~ 2 minutes
              </span>
            )}
          </span>
        </div>
        <Progress value={progress} className="h-2 mb-4" />
        
        {/* Step Tab Indicators with connectors */}
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            
            return (
              <div key={step.id} className="flex items-center flex-1 last:flex-none">
                <button
                  onClick={() => {
                    if (isCompleted) setCurrentStep(index);
                  }}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap",
                    isCurrent && "bg-gmh-slate text-white shadow-sm",
                    isCompleted && "bg-gmh-slate/10 text-gmh-slate cursor-pointer hover:bg-gmh-slate/20",
                    !isCompleted && !isCurrent && "bg-muted text-muted-foreground"
                  )}
                  disabled={!isCompleted && !isCurrent}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <StepIcon className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">{step.shortTitle}</span>
                </button>
                {index < STEPS.length - 1 && (
                  <div className={cn(
                    "flex-1 mx-3 border-t-2 border-dashed",
                    index < currentStep ? "border-gmh-slate/40" : "border-border"
                  )} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <CardContent className="p-6 md:p-8">
        {/* Step 1: Mentor Identity */}
        {currentStep === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-1">Tell us about yourself and the knowledge you want to share</h2>
              <p className="text-muted-foreground text-sm">This profile is separate from your Finder profile</p>
            </div>

            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-background p-5 space-y-4">
                <div>
                  <Label htmlFor="full_name" className="text-base font-bold">Display Name / Brand Name *</Label>
                  <p className="text-sm text-muted-foreground mb-2">This is how people will see you</p>
                  <Input
                    id="full_name"
                    placeholder="e.g., Sarah Johnson or Johnson Coaching"
                    value={formData.full_name}
                    onChange={(e) => updateField('full_name', e.target.value)}
                    className={cn("bg-muted/30", errors.full_name && 'border-destructive')}
                  />
                  {errors.full_name && (
                    <p className="text-sm text-destructive mt-1">{errors.full_name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email" className="text-base font-bold">Business Email <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@yourbusiness.com"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={cn("bg-muted/30", errors.email && 'border-destructive')}
                    disabled={isLoggedIn}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive mt-1">{errors.email}</p>
                  )}
                </div>

                {!isLoggedIn && (
                  <>
                    <div>
                      <Label htmlFor="password" className="text-base font-bold">Password *</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="At least 8 characters"
                        value={formData.password}
                        onChange={(e) => updateField('password', e.target.value)}
                        className={cn("bg-muted/30", errors.password && 'border-destructive')}
                      />
                      {errors.password && (
                        <p className="text-sm text-destructive mt-1">{errors.password}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword" className="text-base font-bold">Confirm Password *</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        className={cn("bg-muted/30", errors.confirmPassword && 'border-destructive')}
                      />
                      {errors.confirmPassword && (
                        <p className="text-sm text-destructive mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <Label className="text-base font-bold">Professional Presence <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <p className="text-sm text-muted-foreground mb-2">Add your website, social media, or professional profiles</p>
                  <div className="mt-2 rounded-lg border border-border bg-muted/20 p-4 space-y-3">
                    {formData.social_links.map((link, index) => (
                      <div key={index} className="flex flex-col sm:flex-row gap-2">
                        <Select
                          value={link.type}
                          onValueChange={(value) => {
                            const updated = [...formData.social_links];
                            updated[index] = { ...updated[index], type: value };
                            updateField('social_links', updated as any);
                          }}
                        >
                          <SelectTrigger className="w-full sm:w-[140px] bg-background">
                            <SelectValue placeholder="Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="website">Website</SelectItem>
                            <SelectItem value="linkedin">LinkedIn</SelectItem>
                            <SelectItem value="instagram">Instagram</SelectItem>
                            <SelectItem value="x">X (Twitter)</SelectItem>
                            <SelectItem value="facebook">Facebook</SelectItem>
                            <SelectItem value="linktree">Linktree</SelectItem>
                            <SelectItem value="youtube">YouTube</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex items-center gap-2 w-full">
                          <Input
                            placeholder="https://..."
                            value={link.url}
                            onChange={(e) => {
                              const updated = [...formData.social_links];
                              updated[index] = { ...updated[index], url: e.target.value };
                              updateField('social_links', updated as any);
                            }}
                            className="bg-background flex-1"
                          />
                        {formData.social_links.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="shrink-0"
                            onClick={() => {
                              const updated = formData.social_links.filter((_, i) => i !== index);
                              updateField('social_links', updated as any);
                            }}
                          >
                            <span className="text-muted-foreground">×</span>
                          </Button>
                        )}
                        </div>
                      </div>
                    ))}
                    {formData.social_links.length < 5 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          updateField('social_links', [...formData.social_links, { type: '', url: '' }] as any);
                        }}
                        className="w-full"
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add another link
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Experience */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-1">Share your experience and expertise</h2>
              <p className="text-muted-foreground text-sm">Tell us about your background and skills as a mentor.</p>
            </div>

            <div className="rounded-xl border border-border bg-background p-5 space-y-5">
              <div>
                <Label htmlFor="job_title" className="text-base font-bold">Expertise Headline *</Label>
                <Input
                  id="job_title"
                  placeholder="Summarize your top skills or expertise"
                  value={formData.job_title}
                  onChange={(e) => updateField('job_title', e.target.value)}
                  className={cn("bg-muted/30 mt-1", errors.job_title && 'border-destructive')}
                />
                {errors.job_title && (
                  <p className="text-sm text-destructive mt-1">{errors.job_title}</p>
                )}
              </div>

              <div>
                <Label htmlFor="company" className="text-base font-bold">Expertise Summary</Label>
                <Textarea
                  id="company"
                  placeholder="Describe your experience, credentials, and what makes you a valuable mentor"
                  value={formData.company}
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 300);
                    updateField('company', value);
                  }}
                  rows={2}
                  className="bg-muted/30 mt-1"
                />
                <p className="text-xs text-muted-foreground text-right mt-1">{formData.company.length} / 300</p>
              </div>

              <div>
                <Label className="text-base font-bold">Areas of Expertise * </Label>
                <div className="mt-2 flex items-center gap-2">
                  <Input
                    placeholder="Select up to 5 areas"
                    value={customExpertise}
                    onChange={(e) => setCustomExpertise(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomExpertise();
                      }
                    }}
                    className="bg-muted/30 flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={addCustomExpertise}
                    disabled={formData.expertise_areas.length >= 5}
                    className="shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Selected tags */}
                {formData.expertise_areas.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.expertise_areas.map((area) => (
                      <Badge
                        key={area}
                        className="bg-gmh-amber/20 text-gmh-slate border border-gmh-amber/40 hover:bg-gmh-amber/30 cursor-pointer px-3 py-1.5 text-sm"
                        onClick={() => toggleExpertise(area)}
                      >
                        {area} ×
                      </Badge>
                    ))}
                    {formData.expertise_areas.length < 5 && (
                      <Badge
                        variant="outline"
                        className="cursor-pointer border-dashed border-border hover:bg-muted px-3 py-1.5"
                        onClick={() => document.querySelector<HTMLInputElement>('[placeholder="Select up to 5 areas"]')?.focus()}
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add
                      </Badge>
                    )}
                  </div>
                )}

                {/* Quick-select suggestions */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {EXPERTISE_OPTIONS.filter(o => !formData.expertise_areas.includes(o)).slice(0, 8).map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleExpertise(area)}
                      disabled={formData.expertise_areas.length >= 5}
                      className={cn(
                        "text-xs px-2.5 py-1 rounded-full border transition-colors",
                        formData.expertise_areas.length >= 5
                          ? "border-border text-muted-foreground/50 cursor-not-allowed"
                          : "border-border text-muted-foreground hover:bg-gmh-slate/5 hover:border-gmh-slate/30"
                      )}
                    >
                      {area}
                    </button>
                  ))}
                </div>

                {errors.expertise_areas && (
                  <p className="text-sm text-destructive mt-1">{errors.expertise_areas}</p>
                )}
              </div>

              {/* Tip box */}
              <div className="flex items-start gap-2 bg-gmh-amber/10 border border-gmh-amber/20 rounded-lg px-4 py-3">
                <Lightbulb className="w-4 h-4 text-gmh-amber mt-0.5 shrink-0" />
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Tip:</span> Highlight your top skills that would attract those seeking <span className="font-semibold">your</span> mentorship.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Mentoring */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-1">Define your mentoring presence</h2>
              <p className="text-muted-foreground text-sm">How you'll show up as a mentor</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Left: Form fields */}
              <div className="lg:col-span-3 space-y-5">
                <div>
                  <Label htmlFor="bio" className="text-base font-bold">Professional Bio *</Label>
                  <p className="text-xs text-muted-foreground mb-2">This is what people will see first</p>
                  <Textarea
                    id="bio"
                    placeholder="Tell us about your professional journey, achievements, and what makes you unique..."
                    value={formData.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    rows={4}
                    className={cn("bg-muted/30", errors.bio && 'border-destructive')}
                  />
                  {errors.bio && (
                    <p className="text-sm text-destructive mt-1">{errors.bio}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="why_mentor" className="text-base font-bold">Why do you want to mentor? *</Label>
                  <Textarea
                    id="why_mentor"
                    placeholder="What motivates you to help others? What impact do you hope to make?"
                    value={formData.why_mentor}
                    onChange={(e) => updateField('why_mentor', e.target.value)}
                    rows={3}
                    className={cn("bg-muted/30 mt-1", errors.why_mentor && 'border-destructive')}
                  />
                  {errors.why_mentor && (
                    <p className="text-sm text-destructive mt-1">{errors.why_mentor}</p>
                  )}
                </div>

                <div>
                  <Label className="text-base font-bold">Availability *</Label>
                  <Select
                    value={formData.availability}
                    onValueChange={(value) => updateField('availability', value)}
                  >
                    <SelectTrigger className="bg-muted/30 mt-1">
                      <SelectValue placeholder="How often can you mentor?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-2 hours/week">1-2 hours per week</SelectItem>
                      <SelectItem value="3-5 hours/week">3-5 hours per week</SelectItem>
                      <SelectItem value="6-10 hours/week">6-10 hours per week</SelectItem>
                      <SelectItem value="10+ hours/week">10+ hours per week</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">How much time can you dedicate?</p>
                </div>

                {/* Collapsible Communication Style */}
                <Collapsible open={showStyleSection} onOpenChange={setShowStyleSection}>
                  <CollapsibleTrigger className="flex items-center gap-2 text-sm font-semibold text-foreground hover:text-gmh-slate transition-colors">
                    <ChevronDown className={cn("w-4 h-4 transition-transform", showStyleSection && "rotate-180")} />
                    Communication Style <span className="font-normal text-muted-foreground">(optional)</span>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3">
                    <Textarea
                      id="mentorship_approach"
                      placeholder="Describe how you prefer to work with mentees..."
                      value={formData.mentorship_approach}
                      onChange={(e) => updateField('mentorship_approach', e.target.value)}
                      rows={2}
                      className="bg-muted/30"
                    />
                  </CollapsibleContent>
                </Collapsible>

                {/* Publish section */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div>
                    <p className="font-bold text-foreground">You're about to publish your Mentor profile</p>
                    <p className="text-sm text-muted-foreground">You can edit everything later</p>
                  </div>
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={isSubmitting}
                    className="bg-gmh-slate hover:bg-gmh-slate/90 text-white rounded-full px-6 py-3 font-semibold"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      <>
                        Publish Business Profile
                        <Check className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Right: Live Preview */}
              <div className="lg:col-span-2">
                <div className="rounded-xl border border-border bg-muted/30 p-5 sticky top-4">
                  <h3 className="font-bold text-foreground mb-4">Preview</h3>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gmh-amber/20 border-2 border-gmh-amber/40 flex items-center justify-center">
                      <User className="w-6 h-6 text-gmh-slate" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground text-lg">
                        {formData.full_name || 'Your Name'}
                      </p>
                    </div>
                  </div>
                  
                  {formData.job_title && (
                    <p className="text-sm font-semibold text-gmh-slate mb-3">{formData.job_title}</p>
                  )}

                  {formData.bio ? (
                    <div className="bg-background rounded-lg border border-border p-3 text-sm text-muted-foreground leading-relaxed">
                      {formData.bio.length > 200 ? formData.bio.substring(0, 200) + '...' : formData.bio}
                    </div>
                  ) : (
                    <div className="bg-background rounded-lg border border-border p-3 text-sm text-muted-foreground italic">
                      Your bio will appear here...
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground mt-3 text-right">View Profile →</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation - hidden on step 3 since it has its own publish button */}
        {currentStep < 2 && (
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-border">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 0}
              className={cn(
                "flex items-center gap-2 text-sm font-medium transition-colors",
                currentStep === 0 ? "text-muted-foreground/30 cursor-not-allowed" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <Button
              type="button"
              onClick={handleNext}
              className="min-w-[160px] bg-gmh-slate hover:bg-gmh-slate/90 text-white rounded-full px-6 py-3 font-semibold"
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Back button for step 3 */}
        {currentStep === 2 && (
          <div className="mt-4">
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>
        )}
      </CardContent>

      {/* Next step hint */}
      {nextStepHints[currentStep] && (
        <div className="text-center pb-5 text-sm text-muted-foreground">
          {nextStepHints[currentStep]}
        </div>
      )}
    </Card>
  );
}

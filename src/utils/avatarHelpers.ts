import defaultMaleAvatar from '@/assets/default-male-avatar.png';
import defaultFemaleAvatar from '@/assets/default-female-avatar.png';

/**
 * Gets the appropriate default avatar based on user's name or preference
 * Uses name patterns or falls back to random selection
 */
export function getDefaultAvatar(fullName?: string, preferredGender?: 'male' | 'female' | null): string {
  // If preferred gender is specified, use that — this is the primary source of truth
  if (preferredGender === 'male') return defaultMaleAvatar;
  if (preferredGender === 'female') return defaultFemaleAvatar;

  // Default to male avatar when gender is unknown (no name-based guessing)
  return defaultMaleAvatar;
}

/**
 * Gets the display avatar URL - returns default if no avatar provided
 */
export function getDisplayAvatar(avatarUrl?: string | null, fullName?: string, preferredGender?: 'male' | 'female' | null): string {
  if (avatarUrl && avatarUrl.trim() !== '') {
    return avatarUrl;
  }
  
  return getDefaultAvatar(fullName, preferredGender);
}
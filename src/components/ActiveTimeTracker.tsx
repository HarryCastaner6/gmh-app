import { useActiveTimeTracker } from '@/hooks/useActiveTimeTracker';

/**
 * Invisible component that tracks active platform time for WIP.
 * Mount once inside AuthProvider.
 */
export function ActiveTimeTracker() {
  useActiveTimeTracker();
  return null;
}

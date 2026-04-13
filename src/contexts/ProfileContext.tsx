import React, { createContext, useContext, useState, ReactNode, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { ModeSwitchOverlay } from '@/components/circles/ModeSwitchOverlay';

type ProfileType = 'finder' | 'mentor';

const PROFILE_TYPE_STORAGE_KEY = 'gmh-profile-type';

interface ProfileContextType {
  profileType: ProfileType;
  setProfileType: (type: ProfileType, animate?: boolean) => void;
  isFinderMode: boolean;
  isMentorMode: boolean;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

interface ProfileProviderProps {
  children: ReactNode;
}

export const ProfileProvider: React.FC<ProfileProviderProps> = ({ children }) => {
  const [profileType, setProfileTypeState] = useState<ProfileType>(() => {
    const stored = localStorage.getItem(PROFILE_TYPE_STORAGE_KEY);
    return (stored === 'mentor' || stored === 'finder') ? stored : 'finder';
  });

  const [overlay, setOverlay] = useState<{ from: ProfileType; to: ProfileType } | null>(null);
  const overlayRef = useRef(overlay);
  overlayRef.current = overlay;

  const setProfileType = useCallback((type: ProfileType, animate = true) => {
    if (type === profileType) return;

    if (animate) {
      setOverlay({ from: profileType, to: type });
    } else {
      setProfileTypeState(type);
      localStorage.setItem(PROFILE_TYPE_STORAGE_KEY, type);
    }
  }, [profileType]);

  // Called mid-animation so header/UI transitions behind the overlay
  const handleOverlaySwitch = useCallback(() => {
    const current = overlayRef.current;
    if (current) {
      setProfileTypeState(current.to);
      localStorage.setItem(PROFILE_TYPE_STORAGE_KEY, current.to);
      toast.success(
        current.to === 'mentor' ? 'You are now in Pro mode.' : 'You are now in Customer mode.',
        { duration: 2500 }
      );
    }
  }, []);

  const handleOverlayComplete = useCallback(() => {
    setOverlay(null);
  }, []);

  const value = {
    profileType,
    setProfileType,
    isFinderMode: profileType === 'finder',
    isMentorMode: profileType === 'mentor',
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
      {overlay && (
        <ModeSwitchOverlay
          fromMode={overlay.from}
          toMode={overlay.to}
          onSwitch={handleOverlaySwitch}
          onComplete={handleOverlayComplete}
        />
      )}
    </ProfileContext.Provider>
  );
};

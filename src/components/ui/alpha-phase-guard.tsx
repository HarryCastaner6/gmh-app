import React from 'react';

// Alpha phase is over - this component now just renders children directly
interface AlphaPhaseGuardProps {
  children: React.ReactNode;
  allowFoundingMembers?: boolean;
  customMessage?: string;
}

export const AlphaPhaseGuard = ({ children }: AlphaPhaseGuardProps) => {
  return <>{children}</>;
};

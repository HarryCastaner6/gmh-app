import React from 'react';

// Alpha phase is over - this component now just renders children directly
interface AlphaTooltipProps {
  children: React.ReactNode;
  feature?: string;
  description?: string;
}

export const AlphaTooltip: React.FC<AlphaTooltipProps> = ({ children }) => {
  return <>{children}</>;
};

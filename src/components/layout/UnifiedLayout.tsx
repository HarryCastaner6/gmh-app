import React from 'react';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { FoundingMemberCTA } from '@/components/sections/FoundingMemberCTA';
import { cn } from '@/lib/utils';

interface UnifiedLayoutProps {
  children: React.ReactNode;
  showFoundingMemberCTA?: boolean;
  className?: string;
}

export const UnifiedLayout: React.FC<UnifiedLayoutProps> = ({ 
  children, 
  showFoundingMemberCTA = true,
  className 
}) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className={cn("flex-1 pt-14 lg:pt-20", className)}>
        {children}
      </main>

      {showFoundingMemberCTA && <FoundingMemberCTA />}
      
      <FooterSection />
    </div>
  );
};
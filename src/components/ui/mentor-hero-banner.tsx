import React from 'react';

interface MentorHeroBannerProps {
  className?: string;
  children?: React.ReactNode;
}

export const MentorHeroBanner: React.FC<MentorHeroBannerProps> = ({ 
  className = "", 
  children 
}) => {
  return (
    <div 
      className={`relative bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white ${className}`}
      style={{
        backgroundImage: 'url("/lovable-uploads/mentors-hero-bg.jpeg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay'
      }}
    >
      <div className="absolute inset-0 bg-black/40"></div>
      <div className="relative">
        {children}
      </div>
    </div>
  );
};
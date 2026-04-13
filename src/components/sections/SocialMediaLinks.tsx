import { Button } from "@/components/ui/button";
import { Facebook, Twitter, Instagram, Linkedin, Youtube, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialMediaLinksProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'floating' | 'inline' | 'footer';
}

export const SocialMediaLinks = ({ 
  className, 
  size = 'md', 
  variant = 'inline' 
}: SocialMediaLinksProps) => {
  const socialLinks = [
    { icon: Facebook, href: "https://www.facebook.com/Findyourmentorcom", label: "Facebook" },
    { icon: Twitter, href: "https://x.com/fymentor", label: "X (Twitter)" },
    { icon: Instagram, href: "https://www.instagram.com/getmyselfhelp/?hl=en", label: "Instagram" },
    { icon: Linkedin, href: "https://www.linkedin.com/company/getmyselfhelp", label: "LinkedIn" },
    { icon: Youtube, href: "https://www.youtube.com/@getmyselfhelpcom", label: "YouTube" },
  ];

  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8", 
    lg: "h-10 w-10"
  };

  const iconSize = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5"
  };

  const containerClasses = {
    floating: "fixed top-4 right-4 flex flex-col gap-2 z-40",
    inline: "flex items-center gap-3",
    footer: "flex items-center justify-center gap-4"
  };

  return (
    <div className={cn(containerClasses[variant], className)}>
      {socialLinks.map(({ icon: Icon, href, label }) => (
        <Button
          key={label}
          variant={variant === 'footer' ? 'ghost' : 'outline'}
          size="icon"
          className={cn(
            sizeClasses[size],
            "transition-all duration-300 hover:scale-110",
            variant === 'floating' && "shadow-lg bg-white/90 backdrop-blur-sm hover:bg-gmh-amber hover:text-white",
            variant === 'footer' && "hover:bg-gmh-amber hover:text-white"
          )}
          asChild
        >
          <a 
            href={href} 
            target="_blank" 
            rel="noopener noreferrer"
            aria-label={`Follow us on ${label}`}
          >
            <Icon className={iconSize[size]} />
          </a>
        </Button>
      ))}
    </div>
  );
};
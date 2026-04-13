import * as React from "react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { getDisplayAvatar } from "@/utils/avatarHelpers"
import { cn } from "@/lib/utils"
import { Star } from "lucide-react"

interface ProfileAvatarWithBadgeProps {
  avatarUrl?: string | null
  fullName?: string
  preferredGender?: 'male' | 'female' | null
  className?: string
  fallbackClassName?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  isFoundingMember?: boolean
  showFoundingBadge?: boolean
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
  xl: 'h-20 w-20'
}

const fallbackSizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-lg',
  xl: 'text-2xl'
}

const badgeSizeClasses = {
  sm: 'h-4 w-4 -top-0.5 -right-0.5',
  md: 'h-5 w-5 -top-0.5 -right-0.5',
  lg: 'h-6 w-6 -top-1 -right-1',
  xl: 'h-8 w-8 -top-1 -right-1'
}

const starSizeClasses = {
  sm: 'h-2.5 w-2.5',
  md: 'h-3 w-3',
  lg: 'h-3.5 w-3.5',
  xl: 'h-4 w-4'
}

export const ProfileAvatarWithBadge = React.forwardRef<
  HTMLDivElement,
  ProfileAvatarWithBadgeProps
>(({ 
  avatarUrl, 
  fullName = '', 
  preferredGender, 
  className, 
  fallbackClassName, 
  size = 'md',
  isFoundingMember = false,
  showFoundingBadge = true
}, ref) => {
  const displayAvatar = getDisplayAvatar(avatarUrl, fullName, preferredGender ?? undefined)
  const initials = fullName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div ref={ref} className="relative inline-block">
      <Avatar className={cn(sizeClasses[size], className)}>
        <AvatarImage src={displayAvatar} alt={fullName || 'Profile'} />
        <AvatarFallback className={cn(fallbackSizeClasses[size], fallbackClassName)}>
          {initials || '?'}
        </AvatarFallback>
      </Avatar>
      
      {/* Partner Badge Overlay */}
      {isFoundingMember && showFoundingBadge && (
        <div 
          className={cn(
            "absolute flex items-center justify-center rounded-full bg-gradient-to-br from-gmh-amber to-gmh-amber-dark border-2 border-white shadow-md",
            badgeSizeClasses[size]
          )}
          title="Partner"
        >
          <Star className={cn("text-white fill-white", starSizeClasses[size])} />
        </div>
      )}
    </div>
  )
})

ProfileAvatarWithBadge.displayName = "ProfileAvatarWithBadge"

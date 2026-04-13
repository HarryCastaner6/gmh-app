import * as React from "react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { getDisplayAvatar } from "@/utils/avatarHelpers"
import { cn } from "@/lib/utils"

interface ProfileAvatarProps {
  avatarUrl?: string | null
  fullName?: string
  preferredGender?: 'male' | 'female'
  className?: string
  fallbackClassName?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10', 
  lg: 'h-16 w-16',
  xl: 'h-32 w-32'
}

const fallbackSizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-xl', 
  xl: 'text-3xl'
}

export const ProfileAvatar = React.forwardRef<
  HTMLDivElement,
  ProfileAvatarProps
>(({ avatarUrl, fullName = '', preferredGender, className, fallbackClassName, size = 'md' }, ref) => {
  // Only use default avatar if we have a name and no real avatar - prevents gender flash
  const displayAvatar = avatarUrl && avatarUrl.trim() !== '' 
    ? avatarUrl 
    : getDisplayAvatar(avatarUrl, fullName, preferredGender)
  const initials = fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()

  return (
    <Avatar 
      ref={ref}
      className={cn(sizeClasses[size], className)}
    >
      {(avatarUrl || fullName) && (
        <AvatarImage src={displayAvatar} alt={fullName || 'Profile'} />
      )}
      <AvatarFallback className={cn(fallbackSizeClasses[size], fallbackClassName)}>
        {initials || '?'}
      </AvatarFallback>
    </Avatar>
  )
})

ProfileAvatar.displayName = "ProfileAvatar"
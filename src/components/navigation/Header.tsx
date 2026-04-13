// GMH Navigation header component
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Menu, X, Search, User, LogOut, Settings, Shield, Bell, DollarSign, Mail, LifeBuoy, Wrench, MapPin, Star, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useNotifications } from "@/hooks/useNotifications";
import { ProfileAvatarWithBadge } from "@/components/ui/profile-avatar-with-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { EnhancedNotificationCenter } from "@/components/enhanced/EnhancedNotificationCenter";
import { SkipLinks } from "@/components/accessibility/SkipLinks";

interface NavigationItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
  children?: Array<{ label: string; href: string }>;
}

export const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profileType, setProfileType, isFinderMode, isMentorMode } = useProfile();
  const { profile, loading: profileLoading } = useUserProfile();
  const { unreadCount } = useNotifications();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (!error) {
      navigate("/");
    }
  };

  const navigationItems: NavigationItem[] = [
    {
      label: "Home",
      href: "/",
      hasDropdown: false,
    },
    {
      label: "Find Services",
      href: "/directory",
      hasDropdown: true,
      children: [
        { label: "Browse All Pros", href: "/directory" },
        { label: "By Category", href: "/directory/circles" },
      ],
    },
    {
      label: "For Pros",
      href: "/pricing",
      hasDropdown: true,
      children: [
        { label: "List Your Business", href: "/get-started" },
        { label: "Pricing", href: "/pricing" },
      ],
    },
    {
      label: "About",
      href: "/about",
      hasDropdown: false,
    },
    {
      label: "Support",
      href: "/contact",
      hasDropdown: false,
    },
  ];

  // Pro mode = service provider, Customer mode = person looking for help
  const isProMode = isMentorMode;
  const isCustomerMode = isFinderMode;

  return (
    <>
      <SkipLinks />
      <header
        className="fixed left-0 right-0 z-40 top-0 bg-gmh-slate shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Row: Logo + Actions */}
          <div className="flex items-center justify-between h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gmh-emerald flex items-center justify-center">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-white font-extrabold text-lg leading-tight tracking-tight">GMH</span>
                <span className="text-white/50 text-[10px] font-medium leading-tight">Get Myself Help</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navigationItems.map((item) => (
                <div key={item.label}>
                  {item.hasDropdown && item.children ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="flex items-center gap-1 text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium rounded-lg"
                        >
                          <span>{item.label}</span>
                          <ChevronDown className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-52 bg-background border-border shadow-lg z-[100]">
                        {item.children.map((child) => (
                          <DropdownMenuItem key={child.label} className="cursor-pointer" onClick={() => navigate(child.href)}>
                            {child.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Link
                      to={item.href}
                      className="px-3 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            {/* Right side: Search + User */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <div
                ref={searchContainerRef}
                onClick={() => {
                  if (!isSearchOpen) {
                    setIsSearchOpen(true);
                    setTimeout(() => searchInputRef.current?.focus(), 50);
                  }
                }}
                className="hidden lg:flex items-center gap-2 rounded-full cursor-pointer bg-white/10 hover:bg-white/15 px-3 py-2 transition-colors"
              >
                <Search className="h-4 w-4 text-white/60 flex-shrink-0" />
                {isSearchOpen ? (
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        navigate(`/directory?search=${encodeURIComponent(searchQuery.trim())}`);
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }
                      if (e.key === 'Escape') {
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }, 150);
                    }}
                    placeholder="Search services, pros, or locations..."
                    className="bg-transparent outline-none text-sm text-white placeholder:text-white/50 w-48"
                  />
                ) : (
                  <span className="text-sm text-white/50">Search...</span>
                )}
              </div>

              {/* Notification Bell */}
              {user && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="relative hover:bg-white/10 text-white h-9 w-9"
                    >
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <Badge
                          className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center text-[10px] bg-gmh-emerald text-white border-0"
                        >
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </Badge>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-96 p-0 bg-gmh-slate border-gmh-slate/50 shadow-2xl" align="end">
                    <EnhancedNotificationCenter />
                  </PopoverContent>
                </Popover>
              )}

              {/* User Menu or Auth Buttons */}
              <div className="hidden lg:flex items-center gap-2">
                {user ? (
                  profileLoading ? (
                    <div className="h-9 w-9 rounded-full bg-white/10 animate-pulse" />
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-full border border-white/20 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          {isProMode ? "Pro" : "Customer"}
                          <ProfileAvatarWithBadge
                            key={`header-avatar-${profileType}`}
                            avatarUrl={isProMode ? (profile?.mentor_avatar_url || profile?.avatar_url) : profile?.avatar_url}
                            fullName={profile?.full_name || user.email || ''}
                            preferredGender={profile?.gender as 'male' | 'female' | null}
                            isFoundingMember={profile?.is_partner}
                            size="md"
                            showFoundingBadge={false}
                            className="h-8 w-8 border-2 border-white/30"
                          />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-64 shadow-lg p-0 border bg-background">
                        {/* User info header */}
                        <div className="px-4 py-3 bg-gmh-slate/5 border-b">
                          <p className="text-sm font-semibold truncate">
                            {profile?.full_name || user.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {isProMode ? 'Service Provider' : 'Customer'}
                          </p>
                        </div>

                        {/* Mode Switch */}
                        <div className="px-3 py-3 border-b">
                          <div className="flex items-center rounded-full border bg-muted/30 p-1">
                            <button
                              onClick={() => { setProfileType('finder'); toast.info("Switched to Customer mode."); }}
                              className={cn(
                                "flex-1 px-3 py-1.5 text-xs font-medium rounded-full transition-all",
                                isCustomerMode
                                  ? "bg-gmh-emerald text-white shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              Customer
                            </button>
                            <button
                              onClick={() => { setProfileType('mentor'); toast.info("Switched to Pro mode."); }}
                              className={cn(
                                "flex-1 px-3 py-1.5 text-xs font-medium rounded-full transition-all",
                                isProMode
                                  ? "bg-gmh-slate text-white shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              Pro
                            </button>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="px-2 py-2">
                          <DropdownMenuItem
                            onClick={() => navigate(isProMode ? "/mentor-profile" : "/profile")}
                            className="cursor-pointer rounded-lg"
                          >
                            <User className="mr-2 h-4 w-4" />
                            {isProMode ? 'Business Profile' : 'My Profile'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate("/messages")}
                            className="cursor-pointer rounded-lg"
                          >
                            <Mail className="mr-2 h-4 w-4" />
                            Messages
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate("/bookings")}
                            className="cursor-pointer rounded-lg"
                          >
                            <Briefcase className="mr-2 h-4 w-4" />
                            {isProMode ? 'My Jobs' : 'My Bookings'}
                          </DropdownMenuItem>
                          {isProMode && (
                            <DropdownMenuItem
                              onClick={() => navigate("/affiliate")}
                              className="cursor-pointer rounded-lg"
                            >
                              <DollarSign className="mr-2 h-4 w-4" />
                              Earnings
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => navigate("/contact")}
                            className="cursor-pointer rounded-lg"
                          >
                            <LifeBuoy className="mr-2 h-4 w-4" />
                            Support
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate("/settings")}
                            className="cursor-pointer rounded-lg"
                          >
                            <Settings className="mr-2 h-4 w-4" />
                            Settings
                          </DropdownMenuItem>

                          {profile?.is_admin && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => navigate("/admin")} className="cursor-pointer rounded-lg">
                                <Shield className="mr-2 h-4 w-4" />
                                Admin Panel
                              </DropdownMenuItem>
                            </>
                          )}

                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer rounded-lg text-destructive focus:text-destructive">
                            <LogOut className="mr-2 h-4 w-4" />
                            Log Out
                          </DropdownMenuItem>
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/login")}
                      className="text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium"
                    >
                      Log In
                    </Button>
                    <Button
                      onClick={() => navigate("/get-started")}
                      className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full px-5 text-sm transition-all duration-300 hover:scale-105"
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-white hover:bg-white/10"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t max-h-[calc(100vh-72px)] overflow-y-auto">
            <div className="px-4 py-6 space-y-3">
              {/* Mobile Search */}
              <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2.5 mb-4">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search services, pros, or locations..."
                  className="bg-transparent outline-none text-sm w-full"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = (e.target as HTMLInputElement).value.trim();
                      if (val) {
                        navigate(`/directory?search=${encodeURIComponent(val)}`);
                        setIsMobileMenuOpen(false);
                      }
                    }
                  }}
                />
              </div>

              {navigationItems.map((item) => (
                <div key={item.label}>
                  <Link
                    to={item.href}
                    className="block px-4 py-2.5 text-base font-medium rounded-lg text-foreground hover:bg-muted transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                  {item.hasDropdown && item.children && (
                    <div className="ml-4 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          to={child.href}
                          className="block px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="pt-4 space-y-3 border-t">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 px-4 py-2">
                      <ProfileAvatarWithBadge
                        key={`mobile-avatar-${profileType}`}
                        avatarUrl={isProMode ? (profile?.mentor_avatar_url || profile?.avatar_url) : profile?.avatar_url}
                        fullName={profile?.full_name || user.email || ''}
                        preferredGender={profile?.gender as 'male' | 'female' | null}
                        isFoundingMember={profile?.is_partner}
                        size="sm"
                      />
                      <div>
                        <div className="font-medium text-sm">{profile?.full_name || user.email}</div>
                        <div className="text-xs text-muted-foreground">{isProMode ? 'Service Provider' : 'Customer'}</div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => { navigate(isProMode ? "/mentor-profile" : "/profile"); setIsMobileMenuOpen(false); }}
                    >
                      <User className="h-4 w-4 mr-2" />
                      {isProMode ? 'Business Profile' : 'My Profile'}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => { navigate("/messages"); setIsMobileMenuOpen(false); }}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Messages
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => { navigate("/settings"); setIsMobileMenuOpen(false); }}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Button>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => { handleSignOut(); setIsMobileMenuOpen(false); }}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Log Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => { navigate("/login"); setIsMobileMenuOpen(false); }}
                    >
                      Log In
                    </Button>
                    <Button
                      className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white font-semibold rounded-full"
                      onClick={() => { navigate("/get-started"); setIsMobileMenuOpen(false); }}
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

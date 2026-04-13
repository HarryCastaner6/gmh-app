 import { useState } from "react";
 import {
   Dialog,
   DialogContent,
 } from "@/components/ui/dialog";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { toast } from "sonner";
 import {
   Copy,
   Check,
   MessageCircle,
   Mail,
   Link2,
   MoreHorizontal,
 } from "lucide-react";
 import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
 
// Custom SVG icons for platforms not in Lucide
const WhatsAppIcon = () => (
   <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
     <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
   </svg>
 );
 
 const XIcon = () => (
   <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
     <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
   </svg>
 );
 
 const FacebookIcon = () => (
   <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
     <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
   </svg>
 );
 
 const LinkedInIcon = () => (
   <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
     <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
   </svg>
 );
 
 const TelegramIcon = () => (
   <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
     <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
   </svg>
 );
 
 const MessagesIcon = () => <MessageCircle className="w-6 h-6" />;
 const MailIcon = () => <Mail className="w-6 h-6" />;
 const MoreIcon = () => <MoreHorizontal className="w-6 h-6" />;
 
 interface ShareLink {
   name: string;
   icon: React.FC;
   color: string;
   action: () => void;
 }
 
 interface CircleShareSheetProps {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   circle: {
     id: string;
     name: string;
     description?: string | null;
     image_url?: string | null;
     current_members?: number;
     price_cents?: number;
   };
 }
 
 export function CircleShareSheet({ open, onOpenChange, circle }: CircleShareSheetProps) {
   const [copied, setCopied] = useState(false);
   
   const shareUrl = `https://getmyselfhelp.com/circles/${circle.id}`;
   const shareTitle = circle.name;
   const shareDescription = `Join ${circle.name}`;
   
   // Encoded values for URL params
   const encodedUrl = encodeURIComponent(shareUrl);
   const encodedTitle = encodeURIComponent(shareTitle);
   const encodedDescription = encodeURIComponent(shareDescription);
   
   const handleCopyLink = async () => {
     try {
       await navigator.clipboard.writeText(shareUrl);
       setCopied(true);
       toast.success("Link copied to clipboard!");
       setTimeout(() => setCopied(false), 2000);
     } catch (err) {
       toast.error("Failed to copy link");
     }
   };
   
   const handleNativeShare = async () => {
     if (navigator.share) {
       try {
         await navigator.share({
           title: shareTitle,
           text: shareDescription,
           url: shareUrl,
         });
       } catch (err) {
         // User cancelled or error
         if ((err as Error).name !== "AbortError") {
         // Fallback to copying link if native share fails
         handleCopyLink();
         }
       }
     } else {
       handleCopyLink();
     }
   };
   
   // Platform-specific share links
  const shareLinks: ShareLink[] = [
     {
       name: "Messages",
      icon: MessagesIcon,
       color: "bg-emerald-500",
       action: () => {
         // SMS/iMessage - uses sms: protocol
         window.open(`sms:?&body=${encodedDescription}%20${encodedUrl}`, "_blank");
       },
     },
     {
       name: "WhatsApp",
      icon: WhatsAppIcon,
       color: "bg-[#25D366]",
       action: () => {
         window.open(`https://wa.me/?text=${encodedDescription}%20${encodedUrl}`, "_blank");
       },
     },
     {
       name: "X",
      icon: XIcon,
       color: "bg-black",
       action: () => {
         window.open(`https://twitter.com/intent/tweet?text=${encodedDescription}&url=${encodedUrl}`, "_blank");
       },
     },
     {
       name: "Facebook",
      icon: FacebookIcon,
       color: "bg-[#1877F2]",
       action: () => {
         window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedDescription}`, "_blank");
       },
     },
     {
       name: "LinkedIn",
      icon: LinkedInIcon,
       color: "bg-[#0A66C2]",
       action: () => {
         window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, "_blank");
       },
     },
     {
       name: "Telegram",
      icon: TelegramIcon,
       color: "bg-[#0088cc]",
       action: () => {
         window.open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedDescription}`, "_blank");
       },
     },
     {
       name: "Email",
      icon: MailIcon,
       color: "bg-blue-500",
       action: () => {
         window.open(`mailto:?subject=${encodedTitle}&body=${encodedDescription}%0A%0A${encodedUrl}`, "_blank");
       },
     },
     {
       name: "More",
      icon: MoreIcon,
       color: "bg-muted",
       action: handleNativeShare,
     },
   ];
 
   return (
     <Dialog open={open} onOpenChange={onOpenChange}>
       <DialogContent className="sm:max-w-md p-0 gap-0 rounded-t-3xl sm:rounded-2xl overflow-hidden">
         {/* iOS-style drag indicator */}
         <div className="flex justify-center pt-3 pb-2">
           <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
         </div>
         
         {/* Preview Card */}
         <div className="px-4 pb-4">
           <div className="bg-muted/50 rounded-xl p-3 flex items-center gap-3">
             <Avatar className="h-12 w-12 rounded-lg">
               <AvatarImage src={circle.image_url || undefined} alt={circle.name} />
               <AvatarFallback className="rounded-lg bg-gmh-slate text-white">
                 {circle.name.charAt(0)}
               </AvatarFallback>
             </Avatar>
             <div className="flex-1 min-w-0">
               <h3 className="font-semibold text-sm text-foreground truncate">
                 {circle.name}
               </h3>
               <p className="text-xs text-muted-foreground truncate">
                 getmyselfhelp.com
               </p>
             </div>
           </div>
         </div>
         
         {/* Share Options Grid - iOS 18 style */}
         <div className="px-4 pb-4">
           <div className="grid grid-cols-4 gap-3">
             {shareLinks.map((link) => {
               const IconComponent = link.icon;
               return (
                 <button
                   key={link.name}
                   onClick={link.action}
                   className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-muted/50 transition-colors"
                 >
                   <div className={`w-12 h-12 ${link.color} rounded-full flex items-center justify-center text-white`}>
                    <IconComponent />
                   </div>
                   <span className="text-[10px] text-muted-foreground font-medium">
                     {link.name}
                   </span>
                 </button>
               );
             })}
           </div>
         </div>
         
         {/* Divider */}
         <div className="h-px bg-border mx-4" />
         
         {/* Copy Link Section */}
         <div className="p-4">
           <div className="flex items-center gap-2">
             <div className="flex-1 relative">
               <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
               <Input
                 value={shareUrl}
                 readOnly
                 className="pl-9 pr-4 bg-muted/50 border-0 text-sm truncate"
               />
             </div>
             <Button
               onClick={handleCopyLink}
               variant={copied ? "default" : "outline"}
               size="sm"
               className="shrink-0 gap-1.5"
             >
               {copied ? (
                 <>
                   <Check className="h-4 w-4" />
                   Copied
                 </>
               ) : (
                 <>
                   <Copy className="h-4 w-4" />
                   Copy
                 </>
               )}
             </Button>
           </div>
         </div>
       </DialogContent>
     </Dialog>
   );
 }
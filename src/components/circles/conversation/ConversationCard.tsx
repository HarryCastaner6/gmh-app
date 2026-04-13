 import { useState } from "react";
 import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
 import { MoreHorizontal, ArrowUp, Flame, Brain, Share2 } from "lucide-react";
 import { formatDistanceToNow } from "date-fns";
 import { FoundingMemberBadge } from "@/components/subscription/FoundingMemberBadge";
 
 interface Reply {
   id: string;
   user: {
     full_name: string;
     avatar_url?: string;
   };
   message_text: string;
   created_at: string;
   reactions?: {
     ascending: number;
     onFire: number;
     brainPower: number;
   };
 }
 
 interface ConversationCardProps {
   id: string;
   user: {
     full_name: string;
     avatar_url?: string;
     isFoundingMember?: boolean;
     memberNumber?: number;
   };
   message: string;
   imageUrl?: string;
   createdAt: string;
   reactions: {
     ascending: number;
     onFire: number;
     brainPower: number;
   };
   replies?: Reply[];
   onReact?: (type: "ascending" | "onFire" | "brainPower") => void;
   onShare?: () => void;
   onViewThread?: () => void;
 }
 
 export function ConversationCard({
   user,
   message,
   imageUrl,
   createdAt,
   reactions,
   replies = [],
   onReact,
   onShare,
   onViewThread,
 }: ConversationCardProps) {
   const [activeReaction, setActiveReaction] = useState<string | null>(null);
   const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: false });
 
   const handleReact = (type: "ascending" | "onFire" | "brainPower") => {
     setActiveReaction(activeReaction === type ? null : type);
     onReact?.(type);
   };
 
   return (
     <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
       {/* Main post */}
       <div className="p-4">
         {/* Header */}
         <div className="flex items-start justify-between mb-3">
           <div className="flex items-center gap-3">
             <Avatar className="h-10 w-10">
               <AvatarImage src={user.avatar_url} alt={user.full_name} />
               <AvatarFallback className="bg-gmh-slate text-primary-foreground text-sm">
                 {user.full_name?.charAt(0) || "?"}
               </AvatarFallback>
             </Avatar>
             <div>
               <div className="flex items-center gap-1.5">
                 <span className="font-semibold text-foreground">{user.full_name}</span>
                 {user.isFoundingMember && (
                   <FoundingMemberBadge 
                     memberNumber={user.memberNumber} 
                     size="sm" 
                   />
                 )}
               </div>
               <span className="text-xs text-muted-foreground">{timeAgo} ago</span>
             </div>
           </div>
           <button className="p-1.5 rounded-full hover:bg-muted transition-colors">
             <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
           </button>
         </div>
 
         {/* Message content */}
         <p className="text-foreground text-sm leading-relaxed mb-3">
           {message}
         </p>
 
         {/* Image if present */}
         {imageUrl && (
           <div className="rounded-lg overflow-hidden mb-3">
             <img
               src={imageUrl}
               alt="Shared content"
               className="w-full max-h-[400px] object-contain"
             />
           </div>
         )}
 
         {/* Reaction badges */}
         <div className="flex items-center justify-between">
           <div className="flex items-center gap-2 flex-wrap">
             {reactions.ascending > 0 && (
               <button 
                 onClick={() => handleReact("ascending")}
                 className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                   activeReaction === "ascending"
                     ? "bg-gmh-slate text-primary-foreground"
                     : "bg-gmh-slate/90 text-primary-foreground hover:bg-gmh-slate"
                 }`}
               >
                 <ArrowUp className="w-3 h-3" />
                 Ascending
               </button>
             )}
             <span className="text-xs text-muted-foreground">{reactions.ascending > 0 ? `${(reactions.ascending / 1000).toFixed(1)}K+` : ""}</span>
             
             {reactions.onFire > 0 && (
               <button 
                 onClick={() => handleReact("onFire")}
                 className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                   activeReaction === "onFire"
                     ? "bg-orange-500 text-primary-foreground"
                     : "bg-orange-500/90 text-primary-foreground hover:bg-orange-500"
                 }`}
               >
                 <Flame className="w-3 h-3" />
                 On fire
               </button>
             )}
             <span className="text-xs text-muted-foreground">{reactions.onFire || ""}</span>
             
             {reactions.brainPower > 0 && (
               <button 
                 onClick={() => handleReact("brainPower")}
                 className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                   activeReaction === "brainPower"
                     ? "bg-emerald-500 text-primary-foreground"
                     : "bg-emerald-500/90 text-primary-foreground hover:bg-emerald-500"
                 }`}
               >
                 <Brain className="w-3 h-3" />
                 Brain Power
               </button>
             )}
             <span className="text-xs text-muted-foreground">{reactions.brainPower || ""}</span>
           </div>
           
           <button 
             onClick={onShare}
             className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
           >
             Share
             <Share2 className="w-3.5 h-3.5" />
           </button>
         </div>
 
         {/* Reaction buttons row */}
         <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
           <button 
             onClick={() => handleReact("ascending")}
             className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
               activeReaction === "ascending" 
                 ? "bg-gmh-slate text-primary-foreground" 
                 : "bg-gmh-slate/20 text-gmh-slate hover:bg-gmh-slate/30"
             }`}
           >
             <ArrowUp className="w-4 h-4" />
           </button>
           <button 
             onClick={() => handleReact("onFire")}
             className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
               activeReaction === "onFire" 
                 ? "bg-orange-500 text-primary-foreground" 
                 : "bg-orange-100 text-orange-500 hover:bg-orange-200"
             }`}
           >
             <Flame className="w-4 h-4" />
           </button>
           <button 
             onClick={() => handleReact("brainPower")}
             className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
               activeReaction === "brainPower" 
                 ? "bg-emerald-500 text-primary-foreground" 
                 : "bg-emerald-100 text-emerald-500 hover:bg-emerald-200"
             }`}
           >
             <Brain className="w-4 h-4" />
           </button>
         </div>
       </div>
 
       {/* Replies section */}
       {replies.length > 0 && (
         <div className="border-t border-border bg-muted/30">
           <button 
             onClick={onViewThread}
             className="w-full px-4 py-2 text-left text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
           >
             View Full Discussion
           </button>
           
           <div className="px-4 pb-3 space-y-3">
             {replies.slice(0, 2).map((reply) => (
               <div key={reply.id} className="flex gap-3">
                 <Avatar className="h-8 w-8 flex-shrink-0">
                   <AvatarImage src={reply.user.avatar_url} alt={reply.user.full_name} />
                   <AvatarFallback className="bg-gmh-slate text-primary-foreground text-xs">
                     {reply.user.full_name?.charAt(0) || "?"}
                   </AvatarFallback>
                 </Avatar>
                 <div className="flex-1 min-w-0">
                   <div className="bg-card rounded-lg p-3 border border-border">
                     <div className="flex items-center justify-between mb-1">
                       <div className="flex items-center gap-2">
                         <span className="font-semibold text-sm text-foreground">
                           {reply.user.full_name}
                         </span>
                         <button className="p-0.5">
                           <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                         </button>
                       </div>
                     </div>
                     <span className="text-xs text-muted-foreground mb-1 block">
                       {formatDistanceToNow(new Date(reply.created_at), { addSuffix: false })} ago
                     </span>
                     <p className="text-sm text-foreground">{reply.message_text}</p>
                   </div>
                   
                   {/* Reply reactions */}
                   {reply.reactions && (
                     <div className="flex items-center gap-3 mt-1.5 px-1">
                       {reply.reactions.ascending > 0 && (
                         <span className="flex items-center gap-1 text-xs text-muted-foreground">
                           <span className="w-4 h-4 rounded-full bg-gmh-slate/20 flex items-center justify-center">
                             <ArrowUp className="w-2.5 h-2.5 text-gmh-slate" />
                           </span>
                           {reply.reactions.ascending}
                         </span>
                       )}
                       {reply.reactions.onFire > 0 && (
                         <span className="flex items-center gap-1 text-xs text-muted-foreground">
                           <span className="w-4 h-4 rounded-full bg-orange-100 flex items-center justify-center">
                             <Flame className="w-2.5 h-2.5 text-orange-500" />
                           </span>
                           {reply.reactions.onFire}
                         </span>
                       )}
                       {reply.reactions.brainPower > 0 && (
                         <span className="flex items-center gap-1 text-xs text-muted-foreground">
                           <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center">
                             <Brain className="w-2.5 h-2.5 text-emerald-500" />
                           </span>
                           {reply.reactions.brainPower}
                         </span>
                       )}
                     </div>
                   )}
                 </div>
               </div>
             ))}
           </div>
         </div>
       )}
     </div>
   );
 }
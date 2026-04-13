 import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
 import { ArrowUp, Flame, Brain } from "lucide-react";
 import { formatDistanceToNow } from "date-fns";
 
 interface AskQuestionCardProps {
   user: {
     full_name: string;
     avatar_url?: string;
   };
   question: string;
   createdAt: string;
   reactions?: {
     ascending: number;
     onFire: number;
     brainPower: number;
   };
   answer?: string;
   answeredBy?: {
     full_name: string;
     avatar_url?: string;
   };
 }
 
 export function AskQuestionCard({
   user,
   question,
   createdAt,
   reactions = { ascending: 0, onFire: 0, brainPower: 0 },
   answer,
   answeredBy,
 }: AskQuestionCardProps) {
   const timeAgo = formatDistanceToNow(new Date(createdAt), { addSuffix: false });
 
   return (
     <div className="bg-card rounded-xl border border-border shadow-sm p-4">
       {/* Header */}
       <div className="flex items-center gap-3 mb-2">
         <Avatar className="h-10 w-10">
           <AvatarImage src={user.avatar_url} alt={user.full_name} />
           <AvatarFallback className="bg-gmh-slate text-primary-foreground text-sm">
             {user.full_name?.charAt(0) || "?"}
           </AvatarFallback>
         </Avatar>
         <div>
           <span className="font-semibold text-foreground">{user.full_name}</span>
           <span className="text-muted-foreground mx-1.5">•</span>
           <span className="text-xs text-muted-foreground">About {timeAgo} ago</span>
         </div>
       </div>
 
       {/* Question text */}
       <p className="text-foreground text-sm leading-relaxed mb-3">
         {question}
       </p>
 
       {/* Answer if present */}
       {answer && answeredBy && (
         <div className="bg-muted/50 rounded-lg p-3 mb-3 border-l-2 border-gmh-amber">
           <div className="flex items-center gap-2 mb-1.5">
             <Avatar className="h-6 w-6">
               <AvatarImage src={answeredBy.avatar_url} alt={answeredBy.full_name} />
               <AvatarFallback className="bg-gmh-amber text-gmh-slate text-xs">
                 {answeredBy.full_name?.charAt(0) || "?"}
               </AvatarFallback>
             </Avatar>
             <span className="text-sm font-medium text-foreground">{answeredBy.full_name}</span>
           </div>
           <p className="text-sm text-muted-foreground">{answer}</p>
         </div>
       )}
 
       {/* Reactions */}
       <div className="flex items-center gap-3">
         {reactions.ascending > 0 && (
           <span className="flex items-center gap-1 text-xs text-muted-foreground">
             <span className="w-5 h-5 rounded-full bg-gmh-slate/20 flex items-center justify-center">
               <ArrowUp className="w-3 h-3 text-gmh-slate" />
             </span>
             {reactions.ascending}
           </span>
         )}
         {reactions.onFire > 0 && (
           <span className="flex items-center gap-1 text-xs text-muted-foreground">
             <span className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center">
               <Flame className="w-3 h-3 text-orange-500" />
             </span>
             {reactions.onFire}
           </span>
         )}
         {reactions.brainPower > 0 && (
           <span className="flex items-center gap-1 text-xs text-muted-foreground">
             <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
               <Brain className="w-3 h-3 text-emerald-500" />
             </span>
             {reactions.brainPower}
           </span>
         )}
       </div>
     </div>
   );
 }
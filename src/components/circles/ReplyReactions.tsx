 import { ArrowUp, Flame, Brain } from "lucide-react";
 import { useMessageReactions } from "@/hooks/useMessageReactions";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
 
 interface ReplyReactionsProps {
   messageId: string;
   userId: string | null;
 }
 
 export function ReplyReactions({ messageId, userId }: ReplyReactionsProps) {
   const { counts, userReactions, toggleReaction, isLoading } = useMessageReactions(messageId, userId);
 
   const hasAnyReactions = counts.ascending > 0 || counts.onFire > 0 || counts.brainPower > 0;
 
    return (
      <>
      <div className="flex items-center gap-2 mt-1.5">
       {/* Show existing reactions with counts */}
       {counts.ascending > 0 && (
         <Tooltip>
           <TooltipTrigger asChild>
             <button
               onClick={() => toggleReaction("ascending")}
               disabled={isLoading || !userId}
               className={`flex items-center gap-1 text-xs transition-colors ${
                 userReactions.ascending 
                   ? "text-gmh-slate font-medium" 
                   : "text-muted-foreground hover:text-gmh-slate"
               }`}
             >
               <span className={`w-5 h-5 rounded-full flex items-center justify-center ${
                 userReactions.ascending ? "bg-gmh-slate/30" : "bg-gmh-slate/20"
               }`}>
                 <ArrowUp className="w-3 h-3 text-gmh-slate" />
               </span>
               {counts.ascending}
             </button>
           </TooltipTrigger>
           <TooltipContent>Ascending</TooltipContent>
         </Tooltip>
       )}
       
       {counts.onFire > 0 && (
         <Tooltip>
           <TooltipTrigger asChild>
             <button
               onClick={() => toggleReaction("onFire")}
               disabled={isLoading || !userId}
               className={`flex items-center gap-1 text-xs transition-colors ${
                 userReactions.onFire 
                   ? "text-orange-500 font-medium" 
                   : "text-muted-foreground hover:text-orange-500"
               }`}
             >
               <span className={`w-5 h-5 rounded-full flex items-center justify-center ${
                 userReactions.onFire ? "bg-orange-500/30" : "bg-orange-100"
               }`}>
                 <Flame className="w-3 h-3 text-orange-500" />
               </span>
               {counts.onFire}
             </button>
           </TooltipTrigger>
           <TooltipContent>On Fire</TooltipContent>
         </Tooltip>
       )}
       
       {counts.brainPower > 0 && (
         <Tooltip>
           <TooltipTrigger asChild>
             <button
               onClick={() => toggleReaction("brainPower")}
               disabled={isLoading || !userId}
               className={`flex items-center gap-1 text-xs transition-colors ${
                 userReactions.brainPower 
                   ? "text-emerald-500 font-medium" 
                   : "text-muted-foreground hover:text-emerald-500"
               }`}
             >
               <span className={`w-5 h-5 rounded-full flex items-center justify-center ${
                 userReactions.brainPower ? "bg-emerald-500/30" : "bg-emerald-100"
               }`}>
                 <Brain className="w-3 h-3 text-emerald-500" />
               </span>
               {counts.brainPower}
             </button>
           </TooltipTrigger>
           <TooltipContent>Brain Power</TooltipContent>
         </Tooltip>
       )}
 
       {/* Add reaction buttons (shown when hovering or no reactions yet) */}
       {userId && (
         <div className={`flex items-center gap-1 ${hasAnyReactions ? "opacity-0 group-hover:opacity-100" : ""} transition-opacity`}>
           {counts.ascending === 0 && (
             <Tooltip>
               <TooltipTrigger asChild>
                 <button
                   onClick={() => toggleReaction("ascending")}
                   disabled={isLoading}
                   className="w-5 h-5 rounded-full bg-muted/50 hover:bg-gmh-slate/20 flex items-center justify-center transition-colors"
                 >
                   <ArrowUp className="w-3 h-3 text-muted-foreground hover:text-gmh-slate" />
                 </button>
               </TooltipTrigger>
               <TooltipContent>Ascending</TooltipContent>
             </Tooltip>
           )}
           
           {counts.onFire === 0 && (
             <Tooltip>
               <TooltipTrigger asChild>
                 <button
                   onClick={() => toggleReaction("onFire")}
                   disabled={isLoading}
                   className="w-5 h-5 rounded-full bg-muted/50 hover:bg-orange-100 flex items-center justify-center transition-colors"
                 >
                   <Flame className="w-3 h-3 text-muted-foreground hover:text-orange-500" />
                 </button>
               </TooltipTrigger>
               <TooltipContent>On Fire</TooltipContent>
             </Tooltip>
           )}
           
           {counts.brainPower === 0 && (
             <Tooltip>
               <TooltipTrigger asChild>
                 <button
                   onClick={() => toggleReaction("brainPower")}
                   disabled={isLoading}
                   className="w-5 h-5 rounded-full bg-muted/50 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                 >
                   <Brain className="w-3 h-3 text-muted-foreground hover:text-emerald-500" />
                 </button>
               </TooltipTrigger>
               <TooltipContent>Brain Power</TooltipContent>
             </Tooltip>
           )}
         </div>
       )}
      </div>
      </>
    );
  }
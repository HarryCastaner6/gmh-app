 import { useState, useEffect, useCallback } from "react";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 
 type ReactionType = "ascending" | "onFire" | "brainPower";
 
 interface ReactionCounts {
   ascending: number;
   onFire: number;
   brainPower: number;
 }
 
 interface UserReactions {
   ascending: boolean;
   onFire: boolean;
   brainPower: boolean;
 }
 
 export function useMessageReactions(messageId: string, userId: string | null) {
   const [counts, setCounts] = useState<ReactionCounts>({
     ascending: 0,
     onFire: 0,
     brainPower: 0,
   });
   const [userReactions, setUserReactions] = useState<UserReactions>({
     ascending: false,
     onFire: false,
     brainPower: false,
   });
   const [isLoading, setIsLoading] = useState(false);
 
   const fetchReactions = useCallback(async () => {
     if (!messageId) return;
 
     try {
       // Get all reactions for this message
       const { data: reactions, error } = await supabase
         .from("circle_message_reactions")
         .select("reaction_type, user_id")
         .eq("message_id", messageId);
 
       if (error) throw error;
 
       // Count reactions by type
       const newCounts: ReactionCounts = {
         ascending: 0,
         onFire: 0,
         brainPower: 0,
       };
 
       const newUserReactions: UserReactions = {
         ascending: false,
         onFire: false,
         brainPower: false,
       };
 
       reactions?.forEach((reaction) => {
         const type = reaction.reaction_type as ReactionType;
         newCounts[type]++;
         if (reaction.user_id === userId) {
           newUserReactions[type] = true;
         }
       });
 
       setCounts(newCounts);
       setUserReactions(newUserReactions);
     } catch (error) {
       console.error("Error fetching reactions:", error);
     }
   }, [messageId, userId]);
 
   useEffect(() => {
     fetchReactions();
   }, [fetchReactions]);
 
   const toggleReaction = async (reactionType: ReactionType) => {
     if (!userId || isLoading) return;
 
     setIsLoading(true);
     const hasReaction = userReactions[reactionType];
 
     try {
       if (hasReaction) {
         // Remove reaction
         const { error } = await supabase
           .from("circle_message_reactions")
           .delete()
           .eq("message_id", messageId)
           .eq("user_id", userId)
           .eq("reaction_type", reactionType);
 
         if (error) throw error;
 
         // Optimistic update
         setCounts((prev) => ({
           ...prev,
           [reactionType]: Math.max(0, prev[reactionType] - 1),
         }));
         setUserReactions((prev) => ({
           ...prev,
           [reactionType]: false,
         }));
       } else {
         // Add reaction
         const { error } = await supabase
           .from("circle_message_reactions")
           .insert({
             message_id: messageId,
             user_id: userId,
             reaction_type: reactionType,
           });
 
         if (error) throw error;
 
         // Optimistic update
         setCounts((prev) => ({
           ...prev,
           [reactionType]: prev[reactionType] + 1,
         }));
         setUserReactions((prev) => ({
           ...prev,
           [reactionType]: true,
         }));
       }
     } catch (error) {
       console.error("Error toggling reaction:", error);
       toast.error("Failed to update reaction");
       // Refresh to get correct state
       fetchReactions();
     } finally {
       setIsLoading(false);
     }
   };
 
   return {
     counts,
     userReactions,
     toggleReaction,
     isLoading,
   };
 }
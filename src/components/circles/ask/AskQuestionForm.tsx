 import { useState } from "react";
 import { Button } from "@/components/ui/button";
 import { Textarea } from "@/components/ui/textarea";
 
 interface AskQuestionFormProps {
   onSubmit: (question: string, mentionedUserId?: string) => void;
   isSubmitting?: boolean;
   placeholder?: string;
 }
 
 export function AskQuestionForm({ 
   onSubmit, 
   isSubmitting = false,
   placeholder = "What would you like to know? Type @ to mention someone..."
 }: AskQuestionFormProps) {
   const [question, setQuestion] = useState("");
   const maxLength = 500;
 
   const handleSubmit = () => {
     if (!question.trim()) return;
     onSubmit(question.trim());
     setQuestion("");
   };
 
   return (
     <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
       {/* Header */}
       <div className="px-4 py-3 border-b border-border flex items-center gap-3">
         <span className="px-3 py-1 bg-gmh-slate text-primary-foreground text-xs font-semibold rounded">
           New Question
         </span>
         <span className="text-xs text-muted-foreground">
           Use @name to ask someone specific
         </span>
       </div>
 
       {/* Input area */}
       <div className="p-4">
         <Textarea
           value={question}
           onChange={(e) => setQuestion(e.target.value.slice(0, maxLength))}
           placeholder={placeholder}
           className="min-h-[120px] resize-none border-border bg-background text-sm"
         />
       </div>
 
       {/* Footer */}
       <div className="px-4 pb-4 flex items-center justify-between">
         <span className="text-xs text-muted-foreground">
           {question.length}/{maxLength}
         </span>
         <Button
           onClick={handleSubmit}
           disabled={isSubmitting || !question.trim()}
           className="bg-gmh-slate hover:bg-gmh-slate/90 text-primary-foreground px-6"
         >
           {isSubmitting ? "Submitting..." : "Submit"}
         </Button>
       </div>
     </div>
   );
 }
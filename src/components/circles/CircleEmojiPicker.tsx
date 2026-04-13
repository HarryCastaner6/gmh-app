import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Smile } from "lucide-react";

const AVAILABLE_EMOJIS = [
  "🎯", "🧠", "💡", "🚀", "🌟", "💪", "🎨", "📚",
  "🤝", "🌍", "❤️", "🔥", "✨", "🏆", "🎓", "💼",
  "🧘", "🎵", "📈", "🌱", "🤖", "⚡", "🎪", "🧩",
];

const MAX_EMOJIS = 3;

interface CircleEmojiPickerProps {
  selected: string[];
  onChange: (emojis: string[]) => void;
  disabled?: boolean;
}

export function CircleEmojiPicker({ selected, onChange, disabled }: CircleEmojiPickerProps) {
  const [open, setOpen] = useState(false);

  const toggleEmoji = (emoji: string) => {
    if (selected.includes(emoji)) {
      onChange(selected.filter(e => e !== emoji));
    } else if (selected.length < MAX_EMOJIS) {
      onChange([...selected, emoji]);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {selected.length > 0 && (
        <div className="flex gap-1 text-xl">
          {selected.map((emoji, i) => (
            <span key={i} className="cursor-pointer hover:scale-125 transition-transform" 
                  onClick={() => !disabled && onChange(selected.filter((_, idx) => idx !== i))}>
              {emoji}
            </span>
          ))}
        </div>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" disabled={disabled} className="h-8 px-2">
            <Smile className="h-4 w-4 mr-1" />
            {selected.length === 0 ? "Add Emojis" : `${selected.length}/${MAX_EMOJIS}`}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <p className="text-xs text-muted-foreground mb-2">
            Pick up to {MAX_EMOJIS} emojis for your circle
          </p>
          <div className="grid grid-cols-8 gap-1">
            {AVAILABLE_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => toggleEmoji(emoji)}
                className={`text-xl p-1 rounded hover:bg-muted transition-colors ${
                  selected.includes(emoji) ? "bg-primary/10 ring-1 ring-primary" : ""
                } ${selected.length >= MAX_EMOJIS && !selected.includes(emoji) ? "opacity-30 cursor-not-allowed" : ""}`}
                disabled={selected.length >= MAX_EMOJIS && !selected.includes(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

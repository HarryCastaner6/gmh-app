import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface NewsTypeFilterProps {
  types: string[];
  selectedType: string | null;
  onTypeChange: (type: string | null) => void;
}

// FYM Brand Colors for news type filter badges
const typeColors: Record<string, string> = {
  'Product Update': 'bg-[hsl(223,91%,18%)]/15 text-[hsl(223,91%,18%)] border-[hsl(223,91%,18%)]/30 hover:bg-[hsl(223,91%,18%)]/25',
  'Press Release': 'bg-[hsl(43,81%,53%)]/20 text-[hsl(40,62%,41%)] border-[hsl(43,81%,53%)]/40 hover:bg-[hsl(43,81%,53%)]/30',
  'Event': 'bg-[hsl(221,86%,53%)]/15 text-[hsl(221,86%,53%)] border-[hsl(221,86%,53%)]/30 hover:bg-[hsl(221,86%,53%)]/25',
  'Design Update': 'bg-[hsl(205,78%,60%)]/15 text-[hsl(219,89%,36%)] border-[hsl(205,78%,60%)]/30 hover:bg-[hsl(205,78%,60%)]/25',
  'Platform Insight': 'bg-[hsl(40,62%,41%)]/15 text-[hsl(40,62%,41%)] border-[hsl(40,62%,41%)]/30 hover:bg-[hsl(40,62%,41%)]/25',
};

export const NewsTypeFilter = ({ types, selectedType, onTypeChange }: NewsTypeFilterProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge
        variant="outline"
        className={cn(
          "cursor-pointer transition-all",
          selectedType === null 
            ? "bg-[hsl(223,91%,18%)] text-white border-[hsl(223,91%,18%)]" 
            : "bg-[hsl(223,91%,18%)]/10 text-[hsl(223,91%,18%)] border-[hsl(223,91%,18%)]/30 hover:bg-[hsl(223,91%,18%)]/20"
        )}
        onClick={() => onTypeChange(null)}
      >
        All Updates
      </Badge>
      {types.map((type) => (
        <Badge
          key={type}
          variant="outline"
          className={cn(
            "cursor-pointer transition-all",
            selectedType === type 
              ? `${typeColors[type]} ring-2 ring-offset-2 ring-offset-background ring-current` 
              : `${typeColors[type]} opacity-60 hover:opacity-100`
          )}
          onClick={() => onTypeChange(selectedType === type ? null : type)}
        >
          {type}
        </Badge>
      ))}
    </div>
  );
};

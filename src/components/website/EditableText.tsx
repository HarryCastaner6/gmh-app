import { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface EditableTextProps {
  value: string;
  onChange: (value: string) => void;
  isEditing: boolean;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export function EditableText({ 
  value, 
  onChange, 
  isEditing, 
  className = "", 
  multiline = false, 
  placeholder = "Click to edit...",
  as: Tag = 'p'
}: EditableTextProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && isEditing) {
      ref.current.textContent = value;
    }
  }, [isEditing]);

  if (!isEditing) {
    return <Tag className={className}>{value || placeholder}</Tag>;
  }

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onChange(e.currentTarget.textContent || '')}
      className={cn(
        className,
        "outline-none ring-2 ring-gmh-amber/40 rounded px-2 py-1 min-h-[1.5em] cursor-text",
        "focus:ring-gmh-amber/60 transition-shadow",
        !value && "text-muted-foreground"
      )}
      data-placeholder={placeholder}
    />
  );
}

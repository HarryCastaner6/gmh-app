import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Pencil, Check, X, Plus } from "lucide-react";
import { toast } from "sonner";

interface EditableListFieldProps {
  label: string;
  items: string[];
  onSave: (items: string[]) => Promise<void>;
  placeholder?: string;
  addButtonText?: string;
  isOwner?: boolean;
}

export function EditableListField({ 
  label, 
  items = [], 
  onSave, 
  placeholder, 
  addButtonText = "Add item",
  isOwner = true 
}: EditableListFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editItems, setEditItems] = useState<string[]>(items || []);
  const [newItem, setNewItem] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Sync editItems when items prop changes (e.g., after data fetch)
  useEffect(() => {
    if (!isEditing) {
      setEditItems(items || []);
    }
  }, [items, isEditing]);

  const handleAddItem = () => {
    if (newItem.trim()) {
      setEditItems([...editItems, newItem.trim()]);
      setNewItem("");
    }
  };

  const handleRemoveItem = (index: number) => {
    setEditItems(editItems.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(editItems);
      setIsEditing(false);
      toast.success(`${label} updated`);
    } catch (error) {
      toast.error(`Failed to update ${label}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditItems(items || []);
    setNewItem("");
    setIsEditing(false);
  };

  if (isEditing && isOwner) {
    return (
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">{label}</label>
        
        {/* Current Items */}
        <div className="flex flex-wrap gap-2">
          {editItems.map((item, index) => (
            <Badge 
              key={index} 
              variant="secondary"
              className="flex items-center gap-1 pr-1"
            >
              {item}
              <button
                onClick={() => handleRemoveItem(index)}
                className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        
        {/* Add New Item */}
        <div className="flex gap-2">
          <Input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder={placeholder}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem())}
            className="flex-1"
          />
          <Button size="sm" variant="outline" onClick={handleAddItem} disabled={!newItem.trim()}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Actions */}
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Save
          </Button>
          <Button size="sm" variant="outline" onClick={handleCancel}>
            <X className="h-4 w-4" />
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-muted-foreground">{label}</label>
        {isOwner && (
          <Button 
            size="sm" 
            variant="ghost" 
            className="opacity-50 hover:opacity-100 transition-opacity h-8"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="h-3 w-3 mr-1" />
            Edit
          </Button>
        )}
      </div>
      {items && items.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <Badge key={index} variant="secondary">
              {item}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground italic text-sm">
          {placeholder || `Click edit to add ${label.toLowerCase()}...`}
        </p>
      )}
    </div>
  );
}

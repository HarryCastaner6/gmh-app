import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Loader2, Trash2 } from "lucide-react";
import { useNewsCategories } from "@/hooks/useNewsCategories";
import { toast } from "sonner";

interface CategorySelectorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const CategorySelector = ({ value, onChange, disabled }: CategorySelectorProps) => {
  const { categories, loading, addCategory, deleteCategory } = useNewsCategories();
  const [isAdding, setIsAdding] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [saving, setSaving] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Please enter a category name");
      return;
    }

    setSaving(true);
    try {
      const newCat = await addCategory(newCategoryName.trim());
      onChange(newCat.name);
      setNewCategoryName("");
      setIsAdding(false);
      setPopoverOpen(false);
      toast.success(`Category "${newCat.name}" created!`);
    } catch (err: any) {
      if (err.message?.includes('duplicate')) {
        toast.error("This category already exists");
      } else {
        toast.error(err.message || "Failed to create category");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete the "${name}" category?`)) return;
    
    try {
      await deleteCategory(id);
      if (value === name) {
        onChange("Product Update"); // Reset to default
      }
      toast.success("Category deleted");
    } catch (err: any) {
      toast.error("Failed to delete category");
    }
  };

  if (loading) {
    return (
      <div className="space-y-2">
        <Label>Category</Label>
        <div className="h-10 bg-muted animate-pulse rounded-md" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label>Category</Label>
      <div className="flex gap-2">
        <Select value={value} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent className="bg-background border shadow-lg z-50">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between group">
                <SelectItem value={cat.name} className="flex-1">
                  {cat.name}
                </SelectItem>
                {!cat.is_default && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(cat.id, cat.name);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </SelectContent>
        </Select>

        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" disabled={disabled}>
              <Plus className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 bg-background border shadow-lg z-50" align="end">
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-sm">Create New Category</h4>
                <p className="text-xs text-muted-foreground">Add a custom category for your news posts</p>
              </div>
              <Input
                placeholder="e.g., Community Spotlight"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              />
              <div className="flex justify-end gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setNewCategoryName("");
                    setPopoverOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button size="sm" onClick={handleAddCategory} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

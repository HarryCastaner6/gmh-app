import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Eye, Save, X } from "lucide-react";

interface WebsiteEditToolbarProps {
  isEditing: boolean;
  onToggleEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
}

export function WebsiteEditToolbar({ isEditing, onToggleEdit, onSave, onCancel, saving }: WebsiteEditToolbarProps) {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gmh-slate text-white rounded-full shadow-2xl px-6 py-3 flex items-center gap-4 border border-white/10">
      {isEditing ? (
        <>
          <span className="text-sm font-medium text-white/80">Editing Website</span>
          <Button
            size="sm"
            onClick={onSave}
            disabled={saving}
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-white rounded-full px-5 h-8 text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onCancel}
            className="text-white/70 hover:text-white hover:bg-white/10 rounded-full h-8 text-xs"
          >
            <X className="w-3.5 h-3.5 mr-1" />
            Cancel
          </Button>
        </>
      ) : (
        <>
          <span className="text-sm font-medium text-white/80">Your Website</span>
          <Button
            size="sm"
            onClick={onToggleEdit}
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-white rounded-full px-5 h-8 text-xs font-semibold"
          >
            <Pencil className="w-3.5 h-3.5 mr-1.5" />
            Edit Website
          </Button>
        </>
      )}
    </div>
  );
}

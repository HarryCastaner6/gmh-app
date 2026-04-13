import { useState, useEffect } from "react";
import { UseFormReturn, FieldValues } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface EditFieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  fieldName: string;
  fieldLabel: string;
  fieldType: "text" | "textarea" | "number" | "select";
  currentValue: any;
  form: UseFormReturn<FieldValues>;
  options?: { value: string; label: string }[];
  helpText?: string;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
}

export function EditFieldModal({
  isOpen,
  onClose,
  fieldName,
  fieldLabel,
  fieldType,
  currentValue,
  form,
  options = [],
  helpText,
  placeholder,
  minLength,
  maxLength,
}: EditFieldModalProps) {
  const [value, setValue] = useState(currentValue);
  const [error, setError] = useState<string | null>(null);

  // Sync local state when the modal opens or currentValue changes
  useEffect(() => {
    if (isOpen) {
      setValue(currentValue);
      setError(null);
    }
  }, [isOpen, currentValue]);

  const handleSave = () => {
    // Basic validation
    if (minLength && typeof value === "string" && value.length < minLength) {
      setError(`Must be at least ${minLength} characters`);
      return;
    }
    if (maxLength && typeof value === "string" && value.length > maxLength) {
      setError(`Must be less than ${maxLength} characters`);
      return;
    }

    form.setValue(fieldName, value, { shouldValidate: true, shouldDirty: true });
    toast.success(`${fieldLabel} updated`);
    onClose();
  };

  const handleClose = () => {
    setValue(currentValue);
    setError(null);
    onClose();
  };

  // Render fields based on type - always in the same order to avoid hook issues
  const renderTextInput = () => (
    <Input
      id="field-value"
      value={value ?? ""}
      onChange={(e) => {
        setValue(e.target.value);
        setError(null);
      }}
      placeholder={placeholder}
      className={error ? "border-destructive" : ""}
    />
  );

  const renderTextarea = () => (
    <Textarea
      id="field-value"
      value={value ?? ""}
      onChange={(e) => {
        setValue(e.target.value);
        setError(null);
      }}
      placeholder={placeholder}
      rows={4}
      className={error ? "border-destructive" : ""}
    />
  );

  const renderNumberInput = () => (
    <Input
      id="field-value"
      type="number"
      value={value ?? 0}
      onChange={(e) => {
        setValue(Number(e.target.value));
        setError(null);
      }}
      className={error ? "border-destructive" : ""}
    />
  );

  const renderSelect = () => (
    <Select value={value ?? ""} onValueChange={(v) => setValue(v)}>
      <SelectTrigger className={error ? "border-destructive" : ""}>
        <SelectValue placeholder="Select an option" />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const renderField = () => {
    switch (fieldType) {
      case "text":
        return renderTextInput();
      case "textarea":
        return renderTextarea();
      case "number":
        return renderNumberInput();
      case "select":
        return renderSelect();
      default:
        return renderTextInput();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit {fieldLabel}</DialogTitle>
          {helpText && (
            <DialogDescription>{helpText}</DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="field-value">{fieldLabel}</Label>
            
            {renderField()}

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            {maxLength && typeof value === "string" && (
              <p className="text-xs text-muted-foreground text-right">
                {value.length}/{maxLength} characters
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

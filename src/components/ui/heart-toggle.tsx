import * as React from "react";
import { cn } from "@/lib/utils";
import "./heart-toggle.css";

interface HeartToggleProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  id?: string;
  className?: string;
}

const HeartToggle = React.forwardRef<HTMLInputElement, HeartToggleProps>(
  ({ checked = false, onCheckedChange, id, className }, ref) => {
    return (
      <div className={cn("heart-toggle-wrapper", className)}>
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          className="heart-toggle-input"
        />
        <label className="heart-toggle-label" htmlFor={id}>
          <i className="heart-left"></i>
          <i className="heart-right"></i>
          <i className="heart-bottom"></i>
          <div className="heart-round"></div>
        </label>
      </div>
    );
  }
);

HeartToggle.displayName = "HeartToggle";

export { HeartToggle };

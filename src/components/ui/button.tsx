import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-card hover:shadow-elegant",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-border bg-background hover:bg-muted hover:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        // FYM Custom Variants
        hero: "bg-gradient-gold text-white hover:shadow-button hover:scale-105 transform transition-all duration-300 font-semibold",
        navy: "bg-gmh-slate text-white hover:bg-gmh-slate-light shadow-elegant hover:shadow-gold",
        gold: "bg-gmh-amber text-white hover:bg-gmh-amber-light shadow-button hover:shadow-elegant",
        "gold-glow": "bg-gmh-amber text-white hover:bg-gmh-amber-light shadow-button hover:shadow-gold-glow hover:scale-105 transform transition-all duration-300 font-semibold",
        cream: "bg-muted text-gmh-slate hover:bg-border border border-border",
        "gold-outline": "border-2 border-gmh-amber text-gmh-amber hover:bg-gmh-amber hover:text-white hover:shadow-button",
        "navy-outline": "border-2 border-gmh-slate text-gmh-slate hover:bg-gmh-slate hover:text-white hover:shadow-elegant",
        movement: "bg-[hsl(var(--destructive))] text-white hover:bg-[hsl(343,95%,40%)] shadow-button hover:shadow-elegant hover:scale-105 transform transition-all duration-300 font-semibold",
        "bright-blue": "bg-gmh-sky-light text-white hover:opacity-90 shadow-card hover:shadow-elegant"
      },
      size: {
        default: "h-11 px-6 py-3",
        sm: "h-9 rounded-lg px-4",
        lg: "h-14 rounded-xl px-10 text-base",
        xl: "h-16 rounded-xl px-12 text-lg",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

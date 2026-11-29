import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

export type ButtonVariant = "primary" | "dark" | "soft" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-primary-hover",
  dark: "bg-text text-surface hover:opacity-90",
  soft: "bg-primary-soft text-primary-text hover:brightness-95",
  outline: "border border-border bg-surface text-text hover:bg-surface-2",
  ghost: "bg-transparent text-primary-text hover:bg-surface-2",
  danger: "bg-danger text-white hover:brightness-110",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3.5 text-sm [&_svg]:size-4",
  md: "h-11 gap-2 px-5 text-sm [&_svg]:size-[18px]",
  lg: "h-12 gap-2 px-6 text-base [&_svg]:size-5",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  fullWidth = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center rounded-control font-semibold transition",
        "focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        SIZE_CLASS[size],
        VARIANT_CLASS[variant],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {isLoading ? <Loader2 className="animate-spin" aria-hidden /> : leftIcon}
      {children}
    </button>
  );
}

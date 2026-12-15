import type { ReactNode } from "react";

export type ButtonProps = {
  variant?: "primary" | "secondary" | "ghost" | "link";
  size?: "md" | "lg";
  loading?: boolean;
  icon?: ReactNode;
  asChild?: boolean;
  children: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant = "primary", size = "md", loading, icon, asChild: _asChild, children, className = "", ...props }: ButtonProps) {
  void _asChild;
  const variants = {
    primary: "bg-emerald-600 text-on-primary",
    secondary: "border border-line bg-surface text-ink-900",
    ghost: "bg-transparent text-ink-900",
    link: "bg-transparent text-emerald-700 underline",
  };
  const sizes = { md: "h-12", lg: "h-12" };

  return (
    <button type="button" disabled={loading || props.disabled} className={`inline-flex items-center justify-center gap-2 rounded-input px-6 font-medium ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {loading ? <span aria-live="polite">{children}</span> : children}
    </button>
  );
}

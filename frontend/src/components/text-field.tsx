import type { InputHTMLAttributes } from "react";

export function TextField({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-foreground">{label}</span>
      <input
        {...props}
        className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors focus:border-accent"
      />
    </label>
  );
}

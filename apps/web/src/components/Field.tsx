import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';

export function Field({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-text-muted transition-colors focus-within:text-primary">
      {label}
      <input
        {...props}
        className="rounded-md border border-border bg-surface px-4 py-2.5 text-text placeholder-border outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

export function SelectField({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-text-muted transition-colors focus-within:text-primary">
      {label}
      <select
        {...props}
        className="rounded-md border border-border bg-surface px-4 py-2.5 text-text outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        {children}
      </select>
    </label>
  );
}

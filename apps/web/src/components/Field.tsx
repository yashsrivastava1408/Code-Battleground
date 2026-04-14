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
        className="rounded-lg border border-border bg-surface-elevated px-4 py-2.5 text-text placeholder-white/20 outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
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
      <div className="relative">
        <select
          {...props}
          className="w-full appearance-none rounded-lg border border-border bg-surface-elevated px-4 py-2.5 text-text outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
        >
          {children}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-text-muted">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </label>
  );
}

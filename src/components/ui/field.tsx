import type { ReactNode } from "react";

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
};

export function Field({ label, hint, error, required, children }: FieldProps) {
  return (
    <fieldset className="rounded-card border border-line bg-surface p-4 sm:p-6">
      <legend className="px-1 text-h3 font-semibold text-ink-950">
        {label}{required ? <span aria-hidden="true" className="text-risk"> *</span> : null}
      </legend>
      <div className="mt-4">{children}</div>
      {error ? <p className="mt-3 text-small text-risk" role="alert">{error}</p> : hint ? <p className="mt-3 text-small text-ink-700">{hint}</p> : null}
    </fieldset>
  );
}

import { Check } from "lucide-react";

export type CheckboxCardOption = { value: string; label: string; description?: string; icon?: React.ReactNode };

export type CheckboxCardGroupProps = {
  name: string;
  options: CheckboxCardOption[];
  columns: "1" | "2";
  value: string[];
  onChange: (value: string[]) => void;
};

export function CheckboxCardGroup({ name, options, columns, value, onChange }: CheckboxCardGroupProps) {
  function toggle(optionValue: string) {
    onChange(value.includes(optionValue) ? value.filter((item) => item !== optionValue) : [...value, optionValue]);
  }

  return (
    <div className={`grid gap-3 ${columns === "2" ? "sm:grid-cols-2" : "grid-cols-1"}`}>
      {options.map((option) => {
        const selected = value.includes(option.value);
        return (
          <label key={option.value} className={`relative flex min-h-12 cursor-pointer items-center gap-3 rounded-input border p-4 ${selected ? "border-emerald-600 bg-emerald-100" : "border-line bg-surface"}`}>
            <input className="sr-only" type="checkbox" name={name} checked={selected} onChange={() => toggle(option.value)} />
            <span className="flex-1 text-body font-medium text-ink-900">{option.label}</span>
            {selected ? <Check size={20} strokeWidth={1.5} className="text-emerald-700" aria-hidden="true" /> : null}
          </label>
        );
      })}
    </div>
  );
}

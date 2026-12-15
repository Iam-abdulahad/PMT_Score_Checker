import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

export type NumberStepperProps = { min: number; max: number; step: number; value: number; onChange: (value: number) => void };

export function NumberStepper({ min, max, step, value, onChange }: NumberStepperProps) {
  const t = useTranslations("wizard.actions");
  return (
    <div className="inline-grid grid-cols-[48px_64px_48px] items-center gap-2">
      <button type="button" className="grid h-12 w-12 place-items-center rounded-input border border-line bg-surface text-ink-900" onClick={() => onChange(Math.max(min, value - step))} aria-label={t("decrease")}><Minus size={20} /></button>
      <output className="text-center text-h2 font-semibold tabular-nums text-ink-950">{value}</output>
      <button type="button" className="grid h-12 w-12 place-items-center rounded-input border border-line bg-surface text-ink-900" onClick={() => onChange(Math.min(max, value + step))} aria-label={t("increase")}><Plus size={20} /></button>
    </div>
  );
}

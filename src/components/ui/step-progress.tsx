import { useTranslations } from "next-intl";

export type StepProgressProps = { steps: Array<{ id: string; label: string }>; current: number };

export function StepProgress({ steps, current }: StepProgressProps) {
  const t = useTranslations("wizard.actions");
  return (
    <ol className="flex items-center gap-2 overflow-x-auto" tabIndex={0} aria-label={t("progress")}>
      {steps.map((step, index) => (
        <li key={step.id} className="flex min-w-12 items-center gap-2" aria-current={index === current ? "step" : undefined}>
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-pill text-small font-semibold ${index <= current ? "bg-emerald-600 text-white" : "border border-line bg-surface text-ink-700"}`}>{index + 1}</span>
          <span className="hidden text-small text-ink-700 md:block">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

import { useTranslations } from "next-intl";
import { ThresholdTrack } from "./threshold-track";

export type ScoreDisplayProps = {
  score: number;
  threshold: number;
  max: number;
  status: "within" | "near" | "above";
  locale: "bn" | "en";
  statusLabel: string;
};

export function ScoreDisplay({ score, threshold, max, status, locale, statusLabel }: ScoreDisplayProps) {
  const t = useTranslations("result");
  const formatNumber = (value: number) => locale === "bn"
    ? String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)])
    : String(value);

  const tone = status === "within" ? "bg-ok-bg text-ok" : status === "near" ? "bg-warn-bg text-warn" : "bg-risk-bg text-risk";

  return (
    <section className="rounded-sheet border border-line bg-surface p-6 shadow-3" aria-live="polite">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-h3 font-semibold text-ink-950">{t("scoreTitle")}</h1>
        <span className={`inline-flex min-h-12 items-center rounded-pill px-4 text-small font-medium ${tone}`}>{statusLabel}</span>
      </div>
      <p className="mt-6 text-[var(--fs-score)] font-semibold leading-none tabular-nums text-ink-950">{formatNumber(score)}</p>
      <div className="mx-auto mt-4 h-[2px] w-12 bg-gold-500" aria-hidden="true" />
      <div className="mt-6">
        <ThresholdTrack value={score} threshold={threshold} max={max} margin={5} />
      </div>
      <p className="mt-3 text-right text-small text-ink-700">{locale === "bn" ? `সীমা ${formatNumber(threshold)}` : `Limit ${formatNumber(threshold)}`}</p>
    </section>
  );
}

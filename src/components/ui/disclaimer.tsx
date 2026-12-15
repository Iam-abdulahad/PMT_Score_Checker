import { useTranslations } from "next-intl";

export type DisclaimerProps = { compact?: boolean };

export function Disclaimer({ compact }: DisclaimerProps) {
  const t = useTranslations("common");
  return <p className={`${compact ? "text-small" : "text-body"} text-ink-700`} role="note">{t("disclaimer")}</p>;
}

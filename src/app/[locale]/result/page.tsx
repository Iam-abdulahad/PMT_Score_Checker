import { setRequestLocale } from "next-intl/server";
import { Result } from "@/components/features/result/result";

export default async function ResultPage({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Result locale={locale} />;
}

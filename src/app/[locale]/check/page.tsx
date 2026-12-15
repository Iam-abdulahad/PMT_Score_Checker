import { setRequestLocale } from "next-intl/server";
import { Wizard } from "@/components/features/wizard/wizard";

export default async function CheckPage({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Wizard locale={locale} />;
}

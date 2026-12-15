import { setRequestLocale } from "next-intl/server";
import { ImportPage } from "@/components/features/import/import-page";

export default async function ImportRoute({ params }: { params: Promise<{ locale: "bn" | "en" }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ImportPage locale={locale} />;
}

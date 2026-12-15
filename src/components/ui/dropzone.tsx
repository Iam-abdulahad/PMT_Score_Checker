import { Upload } from "lucide-react";
import { useTranslations } from "next-intl";

export type DropzoneProps = {
  accept: string;
  onFiles: (files: File[]) => void;
  busy: boolean;
};

export function Dropzone({ accept, onFiles, busy }: DropzoneProps) {
  const t = useTranslations("import");
  return (
    <label className={`grid min-h-64 cursor-pointer place-items-center rounded-sheet border border-dashed border-emerald-500 bg-surface p-6 text-center ${busy ? "opacity-50" : ""}`}>
      <input
        className="sr-only"
        type="file"
        accept={accept}
        disabled={busy}
        onChange={(event) => onFiles(Array.from(event.target.files ?? []))}
      />
      <span className="grid place-items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-pill bg-emerald-100 text-emerald-700"><Upload size={24} strokeWidth={1.5} /></span>
        <span className="text-body font-medium text-ink-900">{t("dropzone")}</span>
      </span>
    </label>
  );
}

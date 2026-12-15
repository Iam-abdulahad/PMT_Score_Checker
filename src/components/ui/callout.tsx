import { Info } from "lucide-react";

export type CalloutProps = { tone: "info" | "warn" | "risk" | "ok"; title: string; children?: React.ReactNode };

export function Callout({ tone, title, children }: CalloutProps) {
  const tones = {
    info: "border-info bg-info-bg text-info",
    warn: "border-warn bg-warn-bg text-warn",
    risk: "border-risk bg-risk-bg text-risk",
    ok: "border-ok bg-ok-bg text-ok",
  };

  return (
    <aside role="note" className={`rounded-card border p-4 ${tones[tone]}`}>
      <div className="flex gap-3"><Info size={20} strokeWidth={1.5} aria-hidden="true" /><div><p className="font-semibold">{title}</p>{children ? <div className="mt-2 text-small">{children}</div> : null}</div></div>
    </aside>
  );
}

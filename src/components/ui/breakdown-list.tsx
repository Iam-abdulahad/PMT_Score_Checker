export type BreakdownItem = { label: string; points: number; max: number };

export type BreakdownListProps = { items: BreakdownItem[] };

export function BreakdownList({ items }: BreakdownListProps) {
  return (
    <div className="divide-y divide-line">
      {items.map((item) => {
        const safeMax = Math.max(item.max, 1);
        const width = Math.min(100, Math.max(0, (item.points / safeMax) * 100));
        return (
          <div key={item.label} className="grid grid-cols-[minmax(0,1fr)_96px_48px] items-center gap-3 py-3">
            <span className="text-small text-ink-900">{item.label}</span>
            <div className="h-3 overflow-hidden rounded-pill bg-surface-2" aria-hidden="true"><div className="h-full rounded-pill bg-emerald-500" style={{ width: `${width}%` }} /></div>
            <span className="text-right text-small tabular-nums text-ink-950">{item.points}</span>
          </div>
        );
      })}
    </div>
  );
}

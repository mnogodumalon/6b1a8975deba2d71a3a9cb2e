// block-brief: 3f07dbcea54b
import { useMemo } from 'react';
import type { DisplayBlockContract } from '@/lib/journey/usePublicEntry';

export default function ZwischenstandStimmenBalken({ id, lists }: DisplayBlockContract) {
  const entwuerfe = lists.entwuerfe ?? [];
  const stimmen = lists.stimmabgabe_und_umfrage ?? [];

  const rows = useMemo(() => {
    const norm = (s: string | undefined) => (s ?? '').trim().toLowerCase();
    const counts = new Map<string, number>();
    for (const e of entwuerfe) counts.set(e.id, 0);
    for (const s of stimmen) {
      for (const key of ['erster_favorit', 'zweiter_favorit']) {
        const v = norm(s.values[key]);
        if (!v) continue;
        const hit = entwuerfe.find(e => e.id.toLowerCase() === v) ?? entwuerfe.find(e => norm(e.values.titel) === v);
        if (hit) counts.set(hit.id, (counts.get(hit.id) ?? 0) + 1);
      }
    }
    return entwuerfe
      .map((e, i) => ({ e, i, n: counts.get(e.id) ?? 0 }))
      .sort((a, b) => b.n - a.n || a.i - b.i);
  }, [entwuerfe, stimmen]);

  const max = Math.max(1, ...rows.map(r => r.n));

  return (
    <section id={id} aria-label="Stimmen je Entwurf" className="w-full">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Noch keine Entwürfe vorhanden.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {rows.map(({ e, n }) => (
            <li key={e.id} data-block-value={JSON.stringify(e.id)} className="min-h-[44px]">
              <div className="mb-1">
                <div className="font-medium break-words">{e.values.titel}</div>
                <div className="text-sm text-muted-foreground break-words">{e.values.planungsbuero}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 flex-1 rounded bg-muted overflow-hidden">
                  <div
                    className="h-full rounded bg-primary"
                    style={{ width: `${(n / max) * 100}%` }}
                    role="img"
                    aria-label={`${n} Stimmen`}
                  />
                </div>
                <span className="min-w-[2.5rem] text-right font-semibold tabular-nums">{n}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
      <ul className="sr-only">
        {stimmen.map(s => (
          <li key={s.id} data-block-value={JSON.stringify(s.id)}>Stimme abgegeben</li>
        ))}
      </ul>
    </section>
  );
}

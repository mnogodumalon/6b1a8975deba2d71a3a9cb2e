import { useZwischenstandPage } from '@/lib/journey/pages/Zwischenstand';
import { recordIdOf } from '@/lib/journey';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { PublicShell } from '@/components/PublicShell';

export default function ZwischenstandView() {
  const page = useZwischenstandPage();

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11 min-w-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }

  const votes = page.lists.stimmabgabe_und_umfrage?.records ?? [];
  const first: Record<string, number> = {};
  const second: Record<string, number> = {};
  for (const v of votes) {
    const a = recordIdOf(v.fields.erster_favorit);
    const b = recordIdOf(v.fields.zweiter_favorit);
    if (a) first[a] = (first[a] ?? 0) + 1;
    if (b) second[b] = (second[b] ?? 0) + 1;
  }
  const rows = page.list.records
    .map(r => ({ r, f: first[r.id] ?? 0, s: second[r.id] ?? 0 }))
    .map(x => ({ ...x, total: x.f + x.s }))
    .sort((p, q) => q.total - p.total);
  const max = Math.max(1, ...rows.map(x => x.total));

  return (
    <PublicShell title={page.heading} eyebrow={tx('Stadtpark-Beteiligung')} description={page.lead || undefined} wide>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground" data-list-empty="">{tx('Noch sind keine Entwürfe eingetragen.')}</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-hidden="true">
            <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm bg-primary" />{tx('Erster Favorit')}</span>
            <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm bg-primary/40" />{tx('Zweiter Favorit')}</span>
          </div>
          <ul className="flex flex-col gap-5" data-display="entwuerfe">
            {rows.map(({ r, f, s, total }) => (
              <li key={r.id} data-display-row={r.id} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="min-w-0 font-semibold leading-snug">{page.list.text(r, 'titel') || '—'}</p>
                  <p className="text-sm font-medium tabular-nums">{total === 1 ? tx('1 Stimme') : tx`${total} Stimmen`}</p>
                </div>
                <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted" role="img"
                  aria-label={tx`${f} als erster Favorit, ${s} als zweiter Favorit`}>
                  <div className="h-full bg-primary" style={{ width: `${(f / max) * 100}%` }} />
                  <div className="h-full bg-primary/40" style={{ width: `${(s / max) * 100}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{tx`${f} erster Favorit · ${s} zweiter Favorit`}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </PublicShell>
  );
}

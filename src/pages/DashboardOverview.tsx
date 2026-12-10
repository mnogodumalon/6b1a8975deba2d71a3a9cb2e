import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { IconPlus, IconCalendarEvent, IconMessageCircle, IconPhoto, IconLock } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { DashboardGrid } from '@/components/DashboardGrid';
import { WorkList } from '@/components/WorkList';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { ParkAbstimmungQr, ZwischenstandQr } from '@/components/widgets/JoinQr';
import type { StimmabgabeUndUmfrage } from '@/types/app';
import { useClock, gruss } from '@/lib/polish';
import { countOf } from '@/config/plan';
import { tx, appLabel, dateFnsLocale } from '@/i18n';

interface VoteRow {
  entwurf: string;
  rang: 1 | 2;
  record: StimmabgabeUndUmfrage;
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { beteiligungszeitraum } = data;
  const crud = useEntityCrud(data);
  const stimmen = crud.enriched.stimmabgabeUndUmfrage;
  const entwuerfe = crud.enriched.entwuerfe;
  const clock = useClock();

  const todayKey = format(clock, 'yyyy-MM-dd');

  // Latest Beteiligungszeitraum record = the current one
  const zeitraum = useMemo(() => {
    const list = [...beteiligungszeitraum].sort((a, b) =>
      (b.fields.startdatum ?? '').localeCompare(a.fields.startdatum ?? ''));
    return list[0];
  }, [beteiligungszeitraum]);

  const start = zeitraum?.fields.startdatum?.slice(0, 10);
  const end = zeitraum?.fields.enddatum?.slice(0, 10);
  const phase: 'none' | 'upcoming' | 'open' | 'closed' =
    !zeitraum || !start || !end ? 'none'
      : todayKey < start ? 'upcoming'
        : todayKey > end ? 'closed' : 'open';

  const fmt = (d?: string) => (d ? format(parseISO(d), 'dd.MM.yyyy', { locale: dateFnsLocale() }) : '—');

  const voteRows = useMemo<ChartRow<VoteRow>[]>(() => {
    const out: ChartRow<VoteRow>[] = [];
    for (const s of stimmen) {
      if (s.erster_favoritName) out.push({ id: `stimme:${s.record_id}:1`, data: { entwurf: s.erster_favoritName, rang: 1, record: s } });
      if (s.zweiter_favoritName) out.push({ id: `stimme:${s.record_id}:2`, data: { entwurf: s.zweiter_favoritName, rang: 2, record: s } });
    }
    return out;
  }, [stimmen]);

  const wishes = useMemo(
    () => stimmen
      .filter(s => (s.fields.wuensche ?? '').trim().length > 0)
      .sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? '')),
    [stimmen],
  );

  const draftStats = useMemo(() => entwuerfe.map(e => {
    const first = stimmen.filter(s => s.erster_favoritName && s.fields.erster_favorit?.endsWith(e.record_id)).length;
    const second = stimmen.filter(s => s.zweiter_favoritName && s.fields.zweiter_favorit?.endsWith(e.record_id)).length;
    return { e, first, second };
  }).sort((a, b) => (b.first * 2 + b.second) - (a.first * 2 + a.second)), [entwuerfe, stimmen]);

  const leader = draftStats[0] && draftStats[0].first + draftStats[0].second > 0 ? draftStats[0] : null;

  let context: string;
  if (phase === 'open' && leader) {
    context = tx`Die Beteiligung läuft bis ${fmt(end)} — aktuell vorn: „${leader.e.fields.titel ?? ''}“ mit ${leader.first} ersten Stimmen.`;
  } else if (phase === 'open') {
    context = tx`Die Beteiligung läuft bis ${fmt(end)} — noch hat niemand abgestimmt.`;
  } else if (phase === 'upcoming') {
    context = tx`Die Beteiligung startet am ${fmt(start)} — bis dahin kannst du die Entwürfe vorbereiten.`;
  } else if (phase === 'closed' && leader) {
    context = tx`Die Abstimmung ist seit ${fmt(end)} geschlossen — vorn liegt „${leader.e.fields.titel ?? ''}“.`;
  } else if (phase === 'closed') {
    context = tx`Die Abstimmung ist seit ${fmt(end)} geschlossen.`;
  } else {
    context = tx`Lege den Beteiligungszeitraum fest, damit die Abstimmung starten kann.`;
  }

  const shownWishes = wishes;

  const phaseLabel = phase === 'open' ? tx('Offen') : phase === 'closed' ? tx('Geschlossen') : phase === 'upcoming' ? tx('Startet bald') : tx('Nicht festgelegt');
  const phaseTone = phase === 'open' ? 'success' : phase === 'closed' ? 'default' : 'warning';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground mt-1">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {zeitraum && crud.beteiligungszeitraum.canWrite && (
            <Button variant="outline" onClick={() => crud.beteiligungszeitraum.openEdit(zeitraum)}>
              <IconCalendarEvent size={16} className="shrink-0 mr-1" />{tx('Zeitraum bearbeiten')}
            </Button>
          )}
          {!zeitraum && crud.beteiligungszeitraum.canWrite && (
            <Button variant="outline" onClick={() => crud.beteiligungszeitraum.openCreate({})}>
              <IconCalendarEvent size={16} className="shrink-0 mr-1" />{tx('Zeitraum festlegen')}
            </Button>
          )}
          {crud.entwuerfe.canWrite && (
            <Button onClick={() => crud.entwuerfe.openCreate({})}>
              <IconPlus size={16} className="shrink-0 mr-1" />{tx('Neuer Entwurf')}
            </Button>
          )}
        </div>
      </div>

      <DashboardGrid
        variant="wide"
        kpis={
          <StatStrip>
            <StatStripItem title={tx('Abgegebene Stimmen')} value={stimmen.length} tone="primary" />
            <StatStripItem
              title={tx('Abstimmung')}
              value={phaseLabel}
              tone={phaseTone}
              icon={phase === 'closed' ? <IconLock size={16} className="text-muted-foreground" /> : undefined}
            />
            <StatStripItem
              title={tx('Zeitraum')}
              value={start && end ? `${fmt(start)} – ${fmt(end)}` : '—'}
            />
            <StatStripItem
              title={tx('Mit Wunsch im Freitext')}
              value={wishes.length}
              icon={<IconMessageCircle size={16} className="text-muted-foreground" />}
            />
          </StatStrip>
        }
        primary={
          <ChartWidget<VoteRow>
            title={tx('Stimmen je Entwurf')}
            rows={voteRows}
            dimension={{ kind: 'category', accessor: r => r.data.entwurf, label: tx('Entwurf') }}
            footer={<>{tx`Erster und zweiter Favorit zusammengezählt — ${countOf('stimmabgabe_und_umfrage', stimmen.length, appLabel('stimmabgabe_und_umfrage'))}`}</>}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Neueste Wünsche (nur intern)')}
              icon={<IconMessageCircle size={16} />}
              items={shownWishes.map(s => ({
                id: s.record_id,
                title: (s.fields.wuensche ?? '').replace(/\s+/g, ' ').slice(0, 140),
                secondLine: (
                  <span className="text-muted-foreground">
                    {s.createdat ? format(parseISO(s.createdat), 'dd.MM.yyyy HH:mm', { locale: dateFnsLocale() }) : ''}
                    {s.fields.altersgruppe_person ? ` · ${s.fields.altersgruppe_person.label}` : ''}
                  </span>
                ),
              }))}
              max={6}
              onItemClick={id => {
                const r = stimmen.find(x => x.record_id === id);
                if (r) crud.stimmabgabeUndUmfrage.openDetail(r);
              }}
              empty={{ text: tx('Noch keine Wünsche eingegangen — sie erscheinen hier, sobald jemand etwas einträgt.') }}
            />
            <WorkList
              title={appLabel('entwuerfe')}
              icon={<IconPhoto size={16} />}
              items={draftStats.map(({ e, first, second }) => ({
                id: e.record_id,
                title: e.fields.titel ?? '—',
                secondLine: (
                  <span className="text-muted-foreground">
                    {e.fields.planungsbuero ?? ''} · {tx`${first} × erster, ${second} × zweiter Favorit`}
                  </span>
                ),
              }))}
              max={5}
              onItemClick={id => {
                const r = entwuerfe.find(x => x.record_id === id);
                if (r) crud.entwuerfe.openDetail(r);
              }}
              empty={crud.entwuerfe.canWrite
                ? { text: tx('Noch kein Entwurf angelegt.'), action: { label: tx('Ersten Entwurf anlegen'), onClick: () => crud.entwuerfe.openCreate({}) } }
                : { text: tx('Noch kein Entwurf angelegt.') }}
            />
            <div className="rounded-[27px] bg-card shadow-lg p-5 overflow-hidden space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{tx('Öffentliche Seiten teilen')}</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <ParkAbstimmungQr />
                <ZwischenstandQr />
              </div>
            </div>
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}

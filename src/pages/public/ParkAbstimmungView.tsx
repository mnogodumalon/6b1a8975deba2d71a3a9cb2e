import { useEffect, useRef, type ReactNode } from 'react';
import { IconArrowLeft, IconLoader2, IconCheck } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { formatDate } from '@/lib/formatters';
import { fieldText, type JourneyRecord } from '@/lib/journey';
import { useParkAbstimmungPage } from '@/lib/journey/pages/ParkAbstimmung';
import { Bound } from '@/components/blocks/Bound';
import { Field } from '@/components/blocks/Field';
import { ChoiceGroup } from '@/components/blocks/ChoiceGroup';
import { FieldErrorSummary } from '@/components/blocks/FieldErrorSummary';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

const SLUG = 'park-abstimmung';

function Picture({ src, alt }: { src: string; alt: string }) {
  if (!/^(https?:|data:|\/)/.test(src)) return null;
  return <img src={src} alt={alt} loading="lazy" className="aspect-video w-full rounded-xl bg-muted object-cover" />;
}

export default function ParkAbstimmungView() {
  const page = useParkAbstimmungPage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const period = page.lists.beteiligungszeitraum;
  const periodBox = period && period.records.length > 0 ? (
    <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4" data-display="beteiligungszeitraum">
      <h2 className="text-base font-semibold">{tx('Beteiligungszeitraum')}</h2>
      {period.records.map((r: JourneyRecord) => {
        const from = period.text(r, 'startdatum');
        const to = period.text(r, 'enddatum');
        const note = period.text(r, 'hinweis_geschlossen');
        return (
          <div key={r.id} className="flex flex-col gap-1" data-display-row={r.id}>
            <p className="font-medium">{period.text(r, 'bezeichnung')}</p>
            {from || to ? <p className="text-sm text-muted-foreground">{from ? formatDate(from) : ''} – {to ? formatDate(to) : ''}</p> : null}
            {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
          </div>
        );
      })}
    </section>
  ) : null;

  const titleOf = (r: JourneyRecord) => fieldText(r, 'titel') || '—';

  const subject = (): ReactNode => {
    if (!e.needsPick) return null;
    const open = e.tried && !e.subject;
    return (
      <div className="flex flex-col gap-3">
        <p className="text-base font-medium" id="park-erster-favorit-label">{tx('Erster Favorit')}</p>
        {e.subjectNote ? <p className="text-sm text-muted-foreground">{e.subjectNote}</p> : null}
        <div
          role="radiogroup"
          aria-labelledby="park-erster-favorit-label"
          aria-required="true"
          aria-invalid={open || undefined}
          className={`grid gap-3 sm:grid-cols-2 ${open ? 'rounded-2xl ring-2 ring-destructive/40 ring-offset-2 ring-offset-background' : ''}`}
          data-entry-subjects=""
        >
          {e.subjects.map(r => {
            const on = e.picked === r.id;
            const img = fieldText(r, 'bild');
            const desc = fieldText(r, 'kurzbeschreibung');
            const buero = fieldText(r, 'planungsbuero');
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => e.pick(r.id)}
                className={`flex min-h-11 flex-col gap-2 overflow-hidden rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  on ? 'border-primary bg-accent' : 'border-border bg-card hover:border-foreground/40'
                }`}
              >
                {img ? <Picture src={img} alt={titleOf(r)} /> : null}
                <span className="flex items-start justify-between gap-2">
                  <span className="block font-semibold leading-snug">{titleOf(r)}</span>
                  {on ? <IconCheck size={20} stroke={2} className="shrink-0 text-primary" aria-hidden="true" /> : null}
                </span>
                {buero ? <span className="block text-xs text-muted-foreground">{buero}</span> : null}
                {desc ? <span className="block whitespace-pre-line text-sm text-muted-foreground">{desc}</span> : null}
              </button>
            );
          })}
        </div>
        {open ? <p role="alert" className="text-sm text-destructive">{tx('Bitte wähle zuerst deinen ersten Favoriten.')}</p> : null}
      </div>
    );
  };

  const labels: Record<string, string> = {
    zweiter_favorit: tx('Zweiter Favorit (optional)'),
    nutzungshaeufigkeit: tx('Wie oft nutzt du den Park?'),
    grund_nie: tx('Warum nutzt du den Park nie?'),
    begleitung: tx('Mit wem bist du meistens im Park?'),
    altersgruppe_kinder: tx('Welche Altersgruppe haben deine Kinder?'),
    wuensche: tx('Deine Wünsche für den Park'),
    altersgruppe_person: tx('Deine Altersgruppe (freiwillig)'),
    postleitzahl: tx('Postleitzahl (freiwillig)'),
  };
  const placeholders: Record<string, string> = {
    grund_nie: tx('Erzähl uns kurz, woran es liegt'),
    wuensche: tx('Was wünschst du dir? (freiwillig)'),
    postleitzahl: tx('z. B. 12345'),
  };

  const fieldGrid = (keys: string[]): ReactNode => (
    <div className="grid gap-4" data-entry-fields="">
      {keys.map(k => {
        if (!e.fields.includes(k)) return null;
        const fb = e.fieldBlock(k);
        const drawn = ((): ReactNode => {
          const pk = e.pickOf(k);
          if (pk) {
            return (
              <Field key={k} form={e.form} name={k} label={labels[k]}>
                <ChoiceGroup id={pk.id} value={pk.value} onChange={pk.onChange} invalid={pk.invalid} options={pk.options} required={pk.required ?? false} />
                {pk.note ? <p className="mt-1 text-sm text-muted-foreground">{pk.note}</p> : null}
              </Field>
            );
          }
          return <Bound key={k} form={e.form} name={k} label={labels[k]} placeholder={placeholders[k]} rows={4} />;
        })();
        return fb ? <CustomSlot key={k} slot={`${SLUG}/${fb.id}`} contract={fb} fallback={drawn} /> : drawn;
      })}
    </div>
  );

  const sendState = e.submit.offline ? (
    <p role="status" className="rounded-xl bg-muted px-3 py-2 text-sm">
      {tx('Keine Verbindung — deine Eingaben sind gesichert. Sobald das Netz wieder da ist, senden wir sie automatisch.')}
    </p>
  ) : e.submit.limited ? (
    <p role="status" className="rounded-xl bg-muted px-3 py-2 text-sm">{tx('Gerade sind viele gleichzeitig hier — wir senden gleich noch einmal.')}</p>
  ) : e.submit.error ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
  ) : e.blocked && !(e.needsPick && !e.subject) ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
  ) : null;

  const sendButton = (
    <Button type="submit" disabled={e.submit.submitting} className="min-h-11 w-full sm:w-auto" data-journey-confirm="">
      {e.submit.submitting ? <IconLoader2 size={16} stroke={1.5} className="mr-2 animate-spin" aria-hidden="true" /> : null}
      {e.submit.submitting ? tx('Wird gesendet …') : tx('Stimme abgeben')}
    </Button>
  );

  let body: ReactNode;
  if (e.uncertain && page.state !== 'sent') {
    body = (
      <div className="flex flex-col items-start gap-3" role="alert">
        <p className="text-sm">{e.uncertain}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Gerade gibt es keine Entwürfe zur Auswahl. Schau später noch einmal vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <SuccessCard focusRef={thanksRef} tabIndex={-1} className="outline-none" role="status"
        heading={tx('Danke für deine Teilnahme!')}
        rows={e.sent.map(row => ({ key: row.key, label: row.label, value: row.value }))}
        rowsProps={{ 'data-entry-sent': '' }}
        actions={(
          <Button type="button" variant="outline" className="min-h-11" onClick={e.another} data-journey-again="">
            {tx('Weitere Stimme abgeben')}
          </Button>
        )} />
    );
  } else if (e.wizard) {
    const W = e.wizard;
    body = (
      <div className="flex flex-col gap-6">
        {periodBox}
        {page.state === 'open' ? e.displayBlocks.filter(b => b.place === 'before').map(b => (
          <CustomSlot key={b.contract.id} slot={`${SLUG}/${b.contract.id}`} contract={b.contract} fallback={null} />
        )) : null}
        <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain"
          answers={e.needsPick && e.subject ? [{ key: 'subject', label: tx('Erster Favorit'), value: titleOf(e.subject), step: W.pickStep }] : undefined}>
          {W.steps.map((keys, i) => {
            const n = i + 1;
            const last = n === W.steps.length && !W.review;
            return (
              <WizardStep key={`step-${n}`} label={page.stepTitles[i] || tx('Deine Angaben')}>
                <form
                  onSubmit={ev => {
                    if (last) { void e.send(ev); return; }
                    ev.preventDefault();
                    ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                  }}
                  noValidate
                  className="flex flex-col gap-5"
                  data-entry-state="form"
                  data-entry-step={n}
                >
                  {n === 1 ? <p className="text-base font-medium" data-entry-question>{tx('Welche Entwürfe gefallen dir am besten?')}</p> : null}
                  {n === W.pickStep ? subject() : null}
                  {fieldGrid(keys)}
                  {last ? (
                    <>
                      {sendState}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <Button type="button" variant="ghost" className="min-h-11 gap-1.5" onClick={() => W.go(n - 1)} data-journey-back="">
                          <IconArrowLeft size={16} aria-hidden="true" />{tx('Zurück')}
                        </Button>
                        {sendButton}
                      </div>
                    </>
                  ) : (
                    <StepNav onNext={W.check} nextStepLabel={page.stepTitles[i + 1] || (n === W.steps.length ? tx('Prüfen') : undefined)} />
                  )}
                </form>
              </WizardStep>
            );
          })}
          {W.review ? (
            <WizardStep key="review" label={tx('Prüfen')}>
              <div className="flex flex-col gap-4">
                <SummaryStep
                  forms={[e.form]}
                  submit={e.submit}
                  confirmLabel={tx('Stimme abgeben')}
                  variants={[{ id: 'send', label: tx('Stimme abgeben'), confirm: () => e.send() }]}
                  items={e.subject ? [{ key: 'subject', label: tx('Erster Favorit'), value: titleOf(e.subject), ...(e.needsPick ? { step: W.pickStep } : {}) }] : []}
                />
                {e.blocked ? <p role="alert" className="text-sm text-destructive">{e.blocked}</p> : null}
              </div>
            </WizardStep>
          ) : null}
        </IntentWizardShell>
        {e.displayBlocks.filter(b => b.place === 'after').map(b => (
          <CustomSlot key={b.contract.id} slot={`${SLUG}/${b.contract.id}`} contract={b.contract} fallback={null} />
        ))}
      </div>
    );
  } else {
    body = (
      <div className="flex flex-col gap-6">
        {periodBox}
        <form onSubmit={ev => { void e.send(ev); }} noValidate className="flex flex-col gap-5" data-entry-state="form">
          <p className="text-base font-medium" data-entry-question>{tx('Welche Entwürfe gefallen dir am besten?')}</p>
          {subject()}
          {e.tried ? <FieldErrorSummary forms={[e.form]} /> : null}
          {fieldGrid(e.fields)}
          {sendState}
          <div>{sendButton}</div>
        </form>
      </div>
    );
  }

  return (
    <PublicShell title={page.heading} description={tx('Schau dir die Entwürfe an, wähle bis zu zwei Favoriten und beantworte danach ein paar kurze Fragen. Alles bleibt anonym.')}>
      {body}
    </PublicShell>
  );
}

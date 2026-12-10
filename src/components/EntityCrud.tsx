/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'entwuerfe'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.entwuerfe.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.entwuerfe.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.entwuerfe.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.entwuerfe              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   entwuerfe: titel, planungsbuero, bild, kurzbeschreibung  ·  ← stimmabgabe_und_umfrage (list + contextual +) · ← stimmabgabe_und_umfrage (list + contextual +)
 *   beteiligungszeitraum: bezeichnung, startdatum, enddatum, hinweis_geschlossen
 *   stimmabgabe_und_umfrage: erster_favorit, zweiter_favorit, nutzungshaeufigkeit, grund_nie, begleitung, altersgruppe_kinder, wuensche, altersgruppe_person, …  ·  → entwuerfe
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Entwuerfe, Beteiligungszeitraum, StimmabgabeUndUmfrage } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichStimmabgabeUndUmfrage } from '@/lib/enrich';
import type { EnrichedStimmabgabeUndUmfrage } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { EntwuerfeDialog, type EntwuerfeDialogDefaults } from '@/components/dialogs/EntwuerfeDialog';
import { EntwuerfeDetails } from '@/components/details/EntwuerfeDetails';
import { BeteiligungszeitraumDialog, type BeteiligungszeitraumDialogDefaults } from '@/components/dialogs/BeteiligungszeitraumDialog';
import { BeteiligungszeitraumDetails } from '@/components/details/BeteiligungszeitraumDetails';
import { StimmabgabeUndUmfrageDialog, type StimmabgabeUndUmfrageDialogDefaults } from '@/components/dialogs/StimmabgabeUndUmfrageDialog';
import { StimmabgabeUndUmfrageDetails } from '@/components/details/StimmabgabeUndUmfrageDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'entwuerfe'; record: Entwuerfe }
  | { type: 'beteiligungszeitraum'; record: Beteiligungszeitraum }
  | { type: 'stimmabgabeUndUmfrage'; record: EnrichedStimmabgabeUndUmfrage };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  entwuerfe: EntityCrudApi<Entwuerfe, EntwuerfeDialogDefaults>;
  beteiligungszeitraum: EntityCrudApi<Beteiligungszeitraum, BeteiligungszeitraumDialogDefaults>;
  stimmabgabeUndUmfrage: EntityCrudApi<StimmabgabeUndUmfrage, StimmabgabeUndUmfrageDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { entwuerfe: Entwuerfe[]; beteiligungszeitraum: Beteiligungszeitraum[]; stimmabgabeUndUmfrage: EnrichedStimmabgabeUndUmfrage[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [entwuerfeDialog, setEntwuerfeDialog] = useState<{ defaults?: EntwuerfeDialogDefaults; editing?: Entwuerfe } | null>(null);
  const [beteiligungszeitraumDialog, setBeteiligungszeitraumDialog] = useState<{ defaults?: BeteiligungszeitraumDialogDefaults; editing?: Beteiligungszeitraum } | null>(null);
  const [stimmabgabeUndUmfrageDialog, setStimmabgabeUndUmfrageDialog] = useState<{ defaults?: StimmabgabeUndUmfrageDialogDefaults; editing?: StimmabgabeUndUmfrage } | null>(null);
  const enrichedStimmabgabeUndUmfrage = useMemo(() => enrichStimmabgabeUndUmfrage(data.stimmabgabeUndUmfrage, { entwuerfeMap: data.entwuerfeMap }), [data.stimmabgabeUndUmfrage, data.entwuerfeMap]);

  function detailEntwuerfe(record: Entwuerfe, push = false) {
    const item: OverlayItem = { type: 'entwuerfe', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitEntwuerfe(fields: Entwuerfe['fields']) {
    const editing = entwuerfeDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setEntwuerfe(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateEntwuerfeEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('entwuerfe')} — ${t('crud_updated')}`, async () => {
        data.setEntwuerfe(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateEntwuerfeEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('entwuerfe', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createEntwuerfeEntry(fields);
      undoToast(`${appLabel('entwuerfe')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('entwuerfe', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailBeteiligungszeitraum(record: Beteiligungszeitraum, push = false) {
    const item: OverlayItem = { type: 'beteiligungszeitraum', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBeteiligungszeitraum(fields: Beteiligungszeitraum['fields']) {
    const editing = beteiligungszeitraumDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBeteiligungszeitraum(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBeteiligungszeitraumEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('beteiligungszeitraum')} — ${t('crud_updated')}`, async () => {
        data.setBeteiligungszeitraum(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBeteiligungszeitraumEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('beteiligungszeitraum', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createBeteiligungszeitraumEntry(fields);
      undoToast(`${appLabel('beteiligungszeitraum')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('beteiligungszeitraum', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailStimmabgabeUndUmfrage(record: StimmabgabeUndUmfrage, push = false) {
    const rec = enrichedStimmabgabeUndUmfrage.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'stimmabgabeUndUmfrage', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitStimmabgabeUndUmfrage(fields: StimmabgabeUndUmfrage['fields']) {
    const editing = stimmabgabeUndUmfrageDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setStimmabgabeUndUmfrage(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateStimmabgabeUndUmfrageEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('stimmabgabe_und_umfrage')} — ${t('crud_updated')}`, async () => {
        data.setStimmabgabeUndUmfrage(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateStimmabgabeUndUmfrageEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('stimmabgabe_und_umfrage', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createStimmabgabeUndUmfrageEntry(fields);
      undoToast(`${appLabel('stimmabgabe_und_umfrage')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('stimmabgabe_und_umfrage', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <EntwuerfeDialog
        open={entwuerfeDialog !== null}
        onClose={() => setEntwuerfeDialog(null)}
        onSubmit={submitEntwuerfe}
        defaultValues={entwuerfeDialog?.defaults}
        recordId={entwuerfeDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Entwuerfe']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Entwuerfe']}
      />
      <BeteiligungszeitraumDialog
        open={beteiligungszeitraumDialog !== null}
        onClose={() => setBeteiligungszeitraumDialog(null)}
        onSubmit={submitBeteiligungszeitraum}
        defaultValues={beteiligungszeitraumDialog?.defaults}
        recordId={beteiligungszeitraumDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Beteiligungszeitraum']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Beteiligungszeitraum']}
      />
      <StimmabgabeUndUmfrageDialog
        open={stimmabgabeUndUmfrageDialog !== null}
        onClose={() => setStimmabgabeUndUmfrageDialog(null)}
        onSubmit={submitStimmabgabeUndUmfrage}
        defaultValues={stimmabgabeUndUmfrageDialog?.defaults}
        recordId={stimmabgabeUndUmfrageDialog?.editing?.record_id}
        entwuerfeList={data.entwuerfe}
        enablePhotoScan={AI_PHOTO_SCAN['StimmabgabeUndUmfrage']}
        enablePhotoLocation={AI_PHOTO_LOCATION['StimmabgabeUndUmfrage']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'entwuerfe') {
            return (
              <>
                <RecordHeader title={displayNameOf('entwuerfe', top.record.fields as Record<string, unknown>) || appLabel('entwuerfe')} subtitle={undefined} />
                <EntwuerfeDetails
                  record={top.record}
                  stimmabgabeUndUmfrageErsterFavoritList={data.stimmabgabeUndUmfrage}
                  onOpenStimmabgabeUndUmfrageErsterFavorit={(r) => detailStimmabgabeUndUmfrage(r, true)}
                  onAddStimmabgabeUndUmfrageErsterFavorit={perms.canWrite('stimmabgabe_und_umfrage') ? () => setStimmabgabeUndUmfrageDialog({ defaults: { erster_favorit: createRecordUrl(APP_IDS.ENTWUERFE, top.record.record_id) } }) : undefined}
                  stimmabgabeUndUmfrageZweiterFavoritList={data.stimmabgabeUndUmfrage}
                  onOpenStimmabgabeUndUmfrageZweiterFavorit={(r) => detailStimmabgabeUndUmfrage(r, true)}
                  onAddStimmabgabeUndUmfrageZweiterFavorit={perms.canWrite('stimmabgabe_und_umfrage') ? () => setStimmabgabeUndUmfrageDialog({ defaults: { zweiter_favorit: createRecordUrl(APP_IDS.ENTWUERFE, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'beteiligungszeitraum') {
            return (
              <>
                <RecordHeader title={displayNameOf('beteiligungszeitraum', top.record.fields as Record<string, unknown>) || appLabel('beteiligungszeitraum')} subtitle={top.record.fields.startdatum ? formatDate(top.record.fields.startdatum) : undefined} />
                <BeteiligungszeitraumDetails
                  record={top.record}
                />
              </>
            );
          }
          if (top.type === 'stimmabgabeUndUmfrage') {
            return (
              <>
                <RecordHeader title={displayNameOf('stimmabgabe_und_umfrage', top.record.fields as Record<string, unknown>) || appLabel('stimmabgabe_und_umfrage')} subtitle={undefined} />
                <StimmabgabeUndUmfrageDetails
                  record={top.record}
                  entwuerfeList={data.entwuerfe}
                  onOpenEntwuerfe={(r) => detailEntwuerfe(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'entwuerfe') return perms.canWrite('entwuerfe');
          if (top.type === 'beteiligungszeitraum') return perms.canWrite('beteiligungszeitraum');
          if (top.type === 'stimmabgabeUndUmfrage') return perms.canWrite('stimmabgabe_und_umfrage');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'entwuerfe') setEntwuerfeDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'beteiligungszeitraum') setBeteiligungszeitraumDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'stimmabgabeUndUmfrage') setStimmabgabeUndUmfrageDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    entwuerfe: {
      openCreate: (defaults?: EntwuerfeDialogDefaults) => (perms.canWrite('entwuerfe') ? setEntwuerfeDialog({ defaults }) : refuse()),
      openEdit: (record: Entwuerfe) => (perms.canWrite('entwuerfe') ? setEntwuerfeDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Entwuerfe) => detailEntwuerfe(record, false),
      canWrite: perms.canWrite('entwuerfe'),
    },
    beteiligungszeitraum: {
      openCreate: (defaults?: BeteiligungszeitraumDialogDefaults) => (perms.canWrite('beteiligungszeitraum') ? setBeteiligungszeitraumDialog({ defaults }) : refuse()),
      openEdit: (record: Beteiligungszeitraum) => (perms.canWrite('beteiligungszeitraum') ? setBeteiligungszeitraumDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Beteiligungszeitraum) => detailBeteiligungszeitraum(record, false),
      canWrite: perms.canWrite('beteiligungszeitraum'),
    },
    stimmabgabeUndUmfrage: {
      openCreate: (defaults?: StimmabgabeUndUmfrageDialogDefaults) => (perms.canWrite('stimmabgabe_und_umfrage') ? setStimmabgabeUndUmfrageDialog({ defaults }) : refuse()),
      openEdit: (record: StimmabgabeUndUmfrage) => (perms.canWrite('stimmabgabe_und_umfrage') ? setStimmabgabeUndUmfrageDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: StimmabgabeUndUmfrage) => detailStimmabgabeUndUmfrage(record, false),
      canWrite: perms.canWrite('stimmabgabe_und_umfrage'),
    },
    enriched: { entwuerfe: data.entwuerfe, beteiligungszeitraum: data.beteiligungszeitraum, stimmabgabeUndUmfrage: enrichedStimmabgabeUndUmfrage },
  };
}

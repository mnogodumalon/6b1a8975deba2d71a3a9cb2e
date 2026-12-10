import type { StimmabgabeUndUmfrage, Entwuerfe } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface StimmabgabeUndUmfrageDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: StimmabgabeUndUmfrage;
  /** N:1-Ziel „Entwuerfe": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  entwuerfeList: Entwuerfe[];
  /** Klick auf die Entwuerfe-Relation → overlay.push auf dessen Detail. */
  onOpenEntwuerfe?: (record: Entwuerfe) => void;
}

export function StimmabgabeUndUmfrageDetails({
  record,
  entwuerfeList,
  onOpenEntwuerfe,
}: StimmabgabeUndUmfrageDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const erster_favoritTarget = entwuerfeList.find(r => r.record_id === extractRecordId(record.fields.erster_favorit));
  const zweiter_favoritTarget = entwuerfeList.find(r => r.record_id === extractRecordId(record.fields.zweiter_favorit));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'nutzungshaeufigkeit')} value={record.fields.nutzungshaeufigkeit} format="pill" />
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'grund_nie')} value={record.fields.grund_nie} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'begleitung')} value={Array.isArray(record.fields.begleitung) ? record.fields.begleitung.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'altersgruppe_kinder')} value={Array.isArray(record.fields.altersgruppe_kinder) ? record.fields.altersgruppe_kinder.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'wuensche')} value={record.fields.wuensche} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'altersgruppe_person')} value={record.fields.altersgruppe_person} format="pill" />
        <RecordField label={fieldLabel('stimmabgabe_und_umfrage', 'postleitzahl')} value={record.fields.postleitzahl} format="text" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('stimmabgabe_und_umfrage', 'erster_favorit')}
          name={erster_favoritTarget ? (displayNameOf('entwuerfe', erster_favoritTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[erster_favoritTarget?.fields.planungsbuero].filter(Boolean).join(' · ') || undefined}
          onClick={erster_favoritTarget && onOpenEntwuerfe ? () => onOpenEntwuerfe!(erster_favoritTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('stimmabgabe_und_umfrage', 'zweiter_favorit')}
          name={zweiter_favoritTarget ? (displayNameOf('entwuerfe', zweiter_favoritTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[zweiter_favoritTarget?.fields.planungsbuero].filter(Boolean).join(' · ') || undefined}
          onClick={zweiter_favoritTarget && onOpenEntwuerfe ? () => onOpenEntwuerfe!(zweiter_favoritTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.STIMMABGABE_UND_UMFRAGE} recordId={record.record_id} readOnly={!perms.canWrite('stimmabgabe_und_umfrage')} />
    </>
  );
}

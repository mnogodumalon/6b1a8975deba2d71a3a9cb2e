import type { Entwuerfe, StimmabgabeUndUmfrage } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface EntwuerfeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Entwuerfe;
  /** 1:N „Stimmabgabe und Umfrage" (erster_favorit): VOLLE Liste — der Block filtert auf diesen Record. */
  stimmabgabeUndUmfrageErsterFavoritList: StimmabgabeUndUmfrage[];
  /** Zeilen-Klick → overlay.push auf das StimmabgabeUndUmfrage-Detail (nie der Edit-Dialog). */
  onOpenStimmabgabeUndUmfrageErsterFavorit: (record: StimmabgabeUndUmfrage) => void;
  /** Kontextuelles „+": öffnet den StimmabgabeUndUmfrage-Dialog mit diesem Record vorgesetzt. */
  onAddStimmabgabeUndUmfrageErsterFavorit?: () => void;
  /** 1:N „Stimmabgabe und Umfrage" (zweiter_favorit): VOLLE Liste — der Block filtert auf diesen Record. */
  stimmabgabeUndUmfrageZweiterFavoritList: StimmabgabeUndUmfrage[];
  /** Zeilen-Klick → overlay.push auf das StimmabgabeUndUmfrage-Detail (nie der Edit-Dialog). */
  onOpenStimmabgabeUndUmfrageZweiterFavorit: (record: StimmabgabeUndUmfrage) => void;
  /** Kontextuelles „+": öffnet den StimmabgabeUndUmfrage-Dialog mit diesem Record vorgesetzt. */
  onAddStimmabgabeUndUmfrageZweiterFavorit?: () => void;
}

export function EntwuerfeDetails({
  record,
  stimmabgabeUndUmfrageErsterFavoritList,
  onOpenStimmabgabeUndUmfrageErsterFavorit,
  onAddStimmabgabeUndUmfrageErsterFavorit,
  stimmabgabeUndUmfrageZweiterFavoritList,
  onOpenStimmabgabeUndUmfrageZweiterFavorit,
  onAddStimmabgabeUndUmfrageZweiterFavorit,
}: EntwuerfeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('entwuerfe', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('entwuerfe', 'planungsbuero')} value={record.fields.planungsbuero} format="text" />
        <RecordField label={fieldLabel('entwuerfe', 'bild')} className="md:col-span-2">
          {record.fields.bild ? (
            <MediaThumbnail src={record.fields.bild as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('entwuerfe', 'kurzbeschreibung')} value={record.fields.kurzbeschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={`${appLabel('stimmabgabe_und_umfrage')} · ${fieldLabel('stimmabgabe_und_umfrage', 'erster_favorit')}`}
        items={stimmabgabeUndUmfrageErsterFavoritList.filter(r => extractRecordId(r.fields.erster_favorit) === record.record_id)}
        map={r => ({ name: displayNameOf('stimmabgabe_und_umfrage', r.fields as Record<string, unknown>) || appLabel('stimmabgabe_und_umfrage'), meta: undefined })}
        onOpen={onOpenStimmabgabeUndUmfrageErsterFavorit}
        onAdd={onAddStimmabgabeUndUmfrageErsterFavorit}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={`${appLabel('stimmabgabe_und_umfrage')} · ${fieldLabel('stimmabgabe_und_umfrage', 'zweiter_favorit')}`}
        items={stimmabgabeUndUmfrageZweiterFavoritList.filter(r => extractRecordId(r.fields.zweiter_favorit) === record.record_id)}
        map={r => ({ name: displayNameOf('stimmabgabe_und_umfrage', r.fields as Record<string, unknown>) || appLabel('stimmabgabe_und_umfrage'), meta: undefined })}
        onOpen={onOpenStimmabgabeUndUmfrageZweiterFavorit}
        onAdd={onAddStimmabgabeUndUmfrageZweiterFavorit}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.ENTWUERFE} recordId={record.record_id} readOnly={!perms.canWrite('entwuerfe')} />
    </>
  );
}

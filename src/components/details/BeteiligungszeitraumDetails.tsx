import type { Beteiligungszeitraum } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface BeteiligungszeitraumDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Beteiligungszeitraum;
}

export function BeteiligungszeitraumDetails({
  record,
}: BeteiligungszeitraumDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('beteiligungszeitraum', 'bezeichnung')} value={record.fields.bezeichnung} format="text" />
        <RecordField label={fieldLabel('beteiligungszeitraum', 'startdatum')} value={record.fields.startdatum} format="date" />
        <RecordField label={fieldLabel('beteiligungszeitraum', 'enddatum')} value={record.fields.enddatum} format="date" />
        <RecordField label={fieldLabel('beteiligungszeitraum', 'hinweis_geschlossen')} value={record.fields.hinweis_geschlossen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BETEILIGUNGSZEITRAUM} recordId={record.record_id} readOnly={!perms.canWrite('beteiligungszeitraum')} />
    </>
  );
}

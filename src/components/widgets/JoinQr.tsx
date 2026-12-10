/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <ParkAbstimmungQr size="34vh" />   → #/public/park-abstimmung (one link for everybody)
 *   <ZwischenstandQr size="34vh" />   → #/public/zwischenstand (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „park-abstimmung“ — one link for everybody — Bürgerinnen und Bürger sehen die Entwürfe mit Bild und Kurzbeschreibung, wählen bis zu zwei Favoriten und beantworten danach anonym den kurzen Fragebogen. Der B */
export function ParkAbstimmungQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="park-abstimmung" {...qr} />;
}
export function useParkAbstimmungLink() {
  return usePublicPageLink('', null, 'park-abstimmung');
}

/** „zwischenstand“ — one link for everybody — Zeigt öffentlich, wie viele Stimmen jeder Entwurf bisher hat, als Balken (erster und zweiter Favorit). Freitexte und Angaben des Fragebogens werden nicht gezeig */
export function ZwischenstandQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="zwischenstand" {...qr} />;
}
export function useZwischenstandLink() {
  return usePublicPageLink('', null, 'zwischenstand');
}

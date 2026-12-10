import type { EnrichedStimmabgabeUndUmfrage } from '@/types/enriched';
import type { Entwuerfe, StimmabgabeUndUmfrage } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface StimmabgabeUndUmfrageMaps {
  entwuerfeMap: Map<string, Entwuerfe>;
}

export function enrichStimmabgabeUndUmfrage(
  stimmabgabeUndUmfrage: StimmabgabeUndUmfrage[],
  maps: StimmabgabeUndUmfrageMaps
): EnrichedStimmabgabeUndUmfrage[] {
  return stimmabgabeUndUmfrage.map(r => ({
    ...r,
    erster_favoritName: resolveDisplay(r.fields.erster_favorit, maps.entwuerfeMap, 'titel'),
    zweiter_favoritName: resolveDisplay(r.fields.zweiter_favorit, maps.entwuerfeMap, 'titel'),
  }));
}

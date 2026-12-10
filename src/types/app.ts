import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Entwuerfe {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    planungsbuero?: string;
    bild?: string;
    kurzbeschreibung?: string;
  };
}

export interface Beteiligungszeitraum {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    bezeichnung?: string;
    startdatum?: string; // Format: YYYY-MM-DD oder ISO String
    enddatum?: string; // Format: YYYY-MM-DD oder ISO String
    hinweis_geschlossen?: string;
  };
}

export interface StimmabgabeUndUmfrage {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    erster_favorit?: RecordUrl; // applookup -> URL zu 'Entwuerfe' Record
    zweiter_favorit?: RecordUrl; // applookup -> URL zu 'Entwuerfe' Record
    nutzungshaeufigkeit?: LookupValue;
    grund_nie?: string;
    begleitung?: LookupValue[];
    altersgruppe_kinder?: LookupValue[];
    wuensche?: string;
    altersgruppe_person?: LookupValue;
    postleitzahl?: string;
  };
}

export const APP_IDS = {
  ENTWUERFE: '6b1a8964966a71274666f8b2',
  BETEILIGUNGSZEITRAUM: '6b1a8968f8f8c549a5707809',
  STIMMABGABE_UND_UMFRAGE: '6b1a8969379c071090696246',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'stimmabgabe_und_umfrage': {
    nutzungshaeufigkeit: [{ key: "taeglich", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'nutzungshaeufigkeit', "taeglich") ?? "Täglich"; } }, { key: "woechentlich", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'nutzungshaeufigkeit', "woechentlich") ?? "Wöchentlich"; } }, { key: "selten", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'nutzungshaeufigkeit', "selten") ?? "Selten"; } }, { key: "nie", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'nutzungshaeufigkeit', "nie") ?? "Nie"; } }],
    begleitung: [{ key: "allein", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'begleitung', "allein") ?? "Allein"; } }, { key: "mit_kindern", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'begleitung', "mit_kindern") ?? "Mit Kindern"; } }, { key: "mit_hund", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'begleitung', "mit_hund") ?? "Mit Hund"; } }, { key: "mit_freunden", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'begleitung', "mit_freunden") ?? "Mit Freunden"; } }],
    altersgruppe_kinder: [{ key: "alter_0_3", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_kinder', "alter_0_3") ?? "0 bis 3 Jahre"; } }, { key: "alter_4_6", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_kinder', "alter_4_6") ?? "4 bis 6 Jahre"; } }, { key: "alter_7_12", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_kinder', "alter_7_12") ?? "7 bis 12 Jahre"; } }, { key: "alter_13_17", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_kinder', "alter_13_17") ?? "13 bis 17 Jahre"; } }],
    altersgruppe_person: [{ key: "unter_18", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_person', "unter_18") ?? "Unter 18 Jahre"; } }, { key: "alter_18_29", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_person', "alter_18_29") ?? "18 bis 29 Jahre"; } }, { key: "alter_30_49", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_person', "alter_30_49") ?? "30 bis 49 Jahre"; } }, { key: "alter_50_64", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_person', "alter_50_64") ?? "50 bis 64 Jahre"; } }, { key: "alter_65_plus", get label() { return lookupLabel('stimmabgabe_und_umfrage', 'altersgruppe_person', "alter_65_plus") ?? "65 Jahre und älter"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'entwuerfe': {
    'titel': 'string/text',
    'planungsbuero': 'string/text',
    'bild': 'file',
    'kurzbeschreibung': 'string/textarea',
  },
  'beteiligungszeitraum': {
    'bezeichnung': 'string/text',
    'startdatum': 'date/date',
    'enddatum': 'date/date',
    'hinweis_geschlossen': 'string/textarea',
  },
  'stimmabgabe_und_umfrage': {
    'erster_favorit': 'applookup/select',
    'zweiter_favorit': 'applookup/select',
    'nutzungshaeufigkeit': 'lookup/radio',
    'grund_nie': 'string/textarea',
    'begleitung': 'multiplelookup/checkbox',
    'altersgruppe_kinder': 'multiplelookup/checkbox',
    'wuensche': 'string/textarea',
    'altersgruppe_person': 'lookup/select',
    'postleitzahl': 'string/text',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateEntwuerfe = StripLookup<Entwuerfe['fields']>;
export type CreateBeteiligungszeitraum = StripLookup<Beteiligungszeitraum['fields']>;
export type CreateStimmabgabeUndUmfrage = StripLookup<StimmabgabeUndUmfrage['fields']>;
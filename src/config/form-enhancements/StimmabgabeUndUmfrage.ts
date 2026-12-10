// Auto-generated. Per-entity form-enhancements config for "Stimmabgabe und Umfrage".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["erster_favorit", "zweiter_favorit"], "cols": "1fr 1fr"}, "nutzungshaeufigkeit", "begleitung", "altersgruppe_kinder", {"row": ["altersgruppe_person", "postleitzahl"], "cols": "2fr 1fr"}, "grund_nie", "wuensche"],
  defaults: {},
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};

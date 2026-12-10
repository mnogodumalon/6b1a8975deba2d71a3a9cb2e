import type { StimmabgabeUndUmfrage } from './app';

export type EnrichedStimmabgabeUndUmfrage = StimmabgabeUndUmfrage & {
  erster_favoritName: string;
  zweiter_favoritName: string;
};

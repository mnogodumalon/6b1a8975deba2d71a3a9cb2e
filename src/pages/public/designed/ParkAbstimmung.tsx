// Generated from the plan — the page „park-abstimmung“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { DesignedDisplay } from '@/components/public/DesignedDisplay';
import { PAGE_BLOCKS } from '@/config/designs';
import { useParkAbstimmungPage } from '@/lib/journey/pages/ParkAbstimmung';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry, display: DesignedDisplay } as unknown as BlockDrawers;

export default function ParkAbstimmung() {
  return <DesignedPage slug="park-abstimmung" blocks={PAGE_BLOCKS['park-abstimmung']} page={useParkAbstimmungPage()} draw={DRAW} />;
}

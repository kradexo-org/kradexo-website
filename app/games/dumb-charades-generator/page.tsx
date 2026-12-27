import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { GameToolPage } from '@/components/GameToolPage';
import { CharadesGame } from '@/components/CharadesGame';

const title = 'Dumb Charades Generator - Bollywood Movie Names';
export const metadata: Metadata = {
  ...pageMeta(title, 'Random Bollywood film titles for dumb charades, with a timer, two-team score and no repeats. Add your own list. Free, no sign-up.', '/games/dumb-charades-generator'),
  title: { absolute: title },
};
export default function Page() { return <GameToolPage slug="dumb-charades-generator"><CharadesGame /></GameToolPage>; }

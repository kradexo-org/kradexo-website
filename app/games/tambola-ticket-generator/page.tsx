import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { GameToolPage } from '@/components/GameToolPage';
import { TambolaGame } from '@/components/TambolaGame';

const title = 'Tambola Ticket Generator and Number Caller';
export const metadata: Metadata = {
  ...pageMeta(title, 'Make printable tambola (housie) tickets, with valid 3x9 layouts and no repeats, and call numbers 1 to 90 with voice. Free, no sign-up.', '/games/tambola-ticket-generator'),
  manifest: '/manifests/tool-tambola-ticket-generator.webmanifest',
  title: { absolute: title },
};
export default function Page() { return <GameToolPage slug="tambola-ticket-generator"><TambolaGame /></GameToolPage>; }

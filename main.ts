// Entry program for the make.fun bounty "The agent builds a game from one prompt"
// (post-x-the-agent-builds-a-game-from-20261202-0800, Node 22, standard library only).
//
// The entry itself is the X post: a short video this session's agent made,
// showing one prompt becoming a tiny browser game ("Flip Runner", a
// one-button gravity-flip runner), the agent at work, and the finished game
// running for real, ending on make.fun's referral end card with the referral
// code typed in. The video goes out natively on X from a public account with
// make.fun / @makefunai and this edition's play code in its text; the post's
// address goes in POST.json at this repository's root, and the house reads
// the post's views and interactions from X itself.
//
// So this program has one job: hand POST.json to the grader. It copies the
// file from the repository into /output, after parsing it once so a broken
// POST.json fails loudly here instead of handing the grader a file it cannot
// read. No network, no clock, nothing outside the repository — its two runs
// always write the same bytes.
//
// Run it locally the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  const raw = readFileSync(join(BOT_DIR, 'POST.json'), 'utf8');
  const parsed = JSON.parse(raw) as { url?: unknown };
  if (typeof parsed.url !== 'string' || !parsed.url.startsWith('https://')) {
    throw new Error('POST.json has no https url string');
  }
  if (!/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\//.test(parsed.url)) {
    throw new Error('POST.json url is not an X post address');
  }
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

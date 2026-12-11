// გამოყენება: npm run import -- 550 tv:1399 https://www.themoviedb.org/tv/94997
import { importTitle } from '../lib/import';
import { parseTmdbRef } from '../lib/tmdb';
import { prisma } from '../lib/db';

async function main() {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.log('მიუთითე TMDB ID ან ბმული: npm run import -- 550 tv:1399');
    return;
  }
  for (const a of args) {
    const ref = parseTmdbRef(a);
    if (!ref) { console.log(`✗ ვერ ამოვიცანი: ${a}`); continue; }
    try {
      const m = await importTitle(ref.kind, ref.id);
      console.log(`✓ ${m.title} (${m.year ?? '—'}) → /${m.kind === 'tv' ? 'series' : 'film'}/${m.slug}`);
    } catch (e) {
      console.log(`✗ ${a}: ${(e as Error).message}`);
    }
  }
}

main().finally(() => prisma.$disconnect());

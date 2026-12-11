// გამოყენება: npm run import -- 550 603 https://www.themoviedb.org/movie/1233413
import { importMovie } from '../lib/import';
import { parseTmdbId } from '../lib/tmdb';
import { prisma } from '../lib/db';

async function main() {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.log('მიუთითე TMDB ID ან ბმული: npm run import -- 550 603');
    return;
  }
  for (const a of args) {
    const id = parseTmdbId(a);
    if (!id) { console.log(`✗ ვერ ამოვიცანი: ${a}`); continue; }
    try {
      const m = await importMovie(id);
      console.log(`✓ ${m.title} (${m.year ?? '—'}) → /film/${m.slug}`);
    } catch (e) {
      console.log(`✗ ${a}: ${(e as Error).message}`);
    }
  }
  console.log('იმპორტირებული ფილმები მონახაზად ინახება — გამოაქვეყნე ადმინ-პანელიდან.');
}

main().finally(() => prisma.$disconnect());

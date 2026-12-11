import { prisma } from './db';
import { importTitle } from './import';
import { discoverPopular, type Kind } from './tmdb';

// მასობრივი იმპორტი ფონურ რეჟიმში — მუდმივ სერვერზე (Railway) პროცესი გვერდის დახურვის შემდეგაც გრძელდება.
export type BulkState = {
  running: boolean; done: number; total: number; added: string[]; errors: string[];
  startedAt: number | null; finishedAt: number | null;
};

const g = globalThis as unknown as { __bulk?: BulkState };
export const bulkState = (): BulkState =>
  (g.__bulk ??= { running: false, done: 0, total: 0, added: [], errors: [], startedAt: null, finishedAt: null });

export function startPopularImport(movies: number, tv: number, publish: boolean): boolean {
  const s = bulkState();
  if (s.running) return false;
  Object.assign(s, { running: true, done: 0, total: movies + tv, added: [], errors: [], startedAt: Date.now(), finishedAt: null });
  void run(movies, tv, publish).catch(e => s.errors.push((e as Error).message)).finally(() => {
    s.running = false;
    s.finishedAt = Date.now();
  });
  return true;
}

async function pick(kind: Kind, count: number): Promise<number[]> {
  const have = new Set((await prisma.movie.findMany({ where: { kind }, select: { tmdbId: true } })).map(m => m.tmdbId));
  const ids: number[] = [];
  for (let page = 1; ids.length < count && page <= 20; page++) {
    for (const id of await discoverPopular(kind, page)) {
      if (!have.has(id) && !ids.includes(id)) ids.push(id);
      if (ids.length >= count) break;
    }
  }
  return ids;
}

async function run(movies: number, tv: number, publish: boolean) {
  const s = bulkState();
  const queue: { kind: Kind; id: number }[] = [
    ...(await pick('movie', movies)).map(id => ({ kind: 'movie' as const, id })),
    ...(await pick('tv', tv)).map(id => ({ kind: 'tv' as const, id })),
  ];
  s.total = queue.length;
  for (const item of queue) {
    try {
      const m = await importTitle(item.kind, item.id, { publish });
      s.added.push(m.titleKa || m.title);
    } catch (e) {
      s.errors.push(`${item.kind}:${item.id} — ${(e as Error).message}`);
    }
    s.done++;
  }
}

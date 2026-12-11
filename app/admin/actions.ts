'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { COOKIE, requireAdmin, sessionToken } from '@/lib/auth';
import { importTitle } from '@/lib/import';
import { startPopularImport } from '@/lib/bulk';
import { parseTmdbRef, type Kind } from '@/lib/tmdb';
import { slugify } from '@/lib/slug';
import { titleHref } from '@/lib/format';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
function back(path: string, msg: string): never {
  redirect(`${path}?msg=${encodeURIComponent(msg)}`);
}

export async function loginAction(form: FormData) {
  const token = await sessionToken();
  if (!token || str(form, 'password') !== process.env.ADMIN_PASSWORD) redirect('/admin/login?error=1');
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  redirect('/admin');
}

export async function logoutAction() {
  (await cookies()).delete(COOKIE);
  redirect('/admin/login');
}

export async function importAction(form: FormData) {
  await requireAdmin();
  const kind: Kind = str(form, 'kind') === 'tv' ? 'tv' : 'movie';
  const ref = parseTmdbRef(str(form, 'tmdb'), kind);
  if (!ref) back('/admin', 'TMDB ID ან ბმული ვერ ამოვიცანი');
  let id: number;
  try {
    const m = await importTitle(ref.kind, ref.id);
    id = m.id;
    if (m.published) revalidateTitle(m);
  } catch (e) {
    back('/admin', 'იმპორტი ვერ მოხერხდა: ' + (e as Error).message);
  }
  back(`/admin/edit/${id}`, 'იმპორტირებულია TMDB-დან');
}

export async function bulkImportAction(form: FormData) {
  await requireAdmin();
  const clamp = (v: string) => Math.min(200, Math.max(0, Number(v) || 0));
  const started = startPopularImport(clamp(str(form, 'movies')), clamp(str(form, 'tv')), form.get('publish') === 'on');
  revalidatePath('/');
  back('/admin', started ? 'მასობრივი იმპორტი დაიწყო — პროგრესი ქვემოთ ჩანს' : 'იმპორტი უკვე მიმდინარეობს');
}

export async function saveAction(form: FormData) {
  await requireAdmin();
  const id = Number(str(form, 'id'));
  const old = await prisma.movie.findUnique({ where: { id } });
  if (!old) redirect('/admin');
  const slug = slugify(str(form, 'slug')) || old.slug;
  const trailer = str(form, 'trailerKey').replace(/.*(?:v=|youtu\.be\/|embed\/)([\w-]{11}).*/, '$1');
  try {
    await prisma.movie.update({
      where: { id },
      data: {
        titleKa: str(form, 'titleKa'),
        slug,
        overviewKa: str(form, 'overviewKa'),
        review: str(form, 'review'),
        metaDescription: str(form, 'metaDescription'),
        trailerKey: trailer || null,
        published: form.get('published') === 'on',
      },
    });
  } catch {
    back(`/admin/edit/${id}`, 'ეს slug უკვე დაკავებულია — აირჩიე სხვა');
  }
  revalidateTitle(old);
  if (slug !== old.slug) revalidateTitle({ kind: old.kind, slug });
  back(`/admin/edit/${id}`, 'შენახულია');
}

export async function deleteAction(form: FormData) {
  await requireAdmin();
  const m = await prisma.movie.delete({ where: { id: Number(str(form, 'id')) } });
  revalidateTitle(m);
  back('/admin', `„${m.titleKa || m.title}“ წაიშალა`);
}

function revalidateTitle(m: { kind: string; slug: string }) {
  revalidatePath(titleHref(m));
  revalidatePath('/');
  revalidatePath('/genre/[slug]', 'page');
  revalidatePath('/person/[slug]', 'page');
}

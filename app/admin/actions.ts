'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { COOKIE, requireAdmin, sessionToken } from '@/lib/auth';
import { importMovie } from '@/lib/import';
import { parseTmdbId } from '@/lib/tmdb';
import { slugify } from '@/lib/slug';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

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
  const id = parseTmdbId(str(form, 'tmdb'));
  if (!id) redirect('/admin?msg=' + encodeURIComponent('TMDB ID ან ბმული ვერ ამოვიცანი'));
  let movieId: number;
  try {
    const m = await importMovie(id);
    movieId = m.id;
    if (m.published) revalidateMovie(m.slug);
  } catch (e) {
    redirect('/admin?msg=' + encodeURIComponent('იმპორტი ვერ მოხერხდა: ' + (e as Error).message));
  }
  redirect(`/admin/edit/${movieId}?msg=` + encodeURIComponent('იმპორტირებულია TMDB-დან'));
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
    redirect(`/admin/edit/${id}?msg=` + encodeURIComponent('ეს slug უკვე დაკავებულია — აირჩიე სხვა'));
  }
  revalidateMovie(old.slug);
  if (slug !== old.slug) revalidateMovie(slug);
  redirect(`/admin/edit/${id}?msg=` + encodeURIComponent('შენახულია'));
}

export async function deleteAction(form: FormData) {
  await requireAdmin();
  const m = await prisma.movie.delete({ where: { id: Number(str(form, 'id')) } });
  revalidateMovie(m.slug);
  redirect('/admin?msg=' + encodeURIComponent(`„${m.titleKa || m.title}“ წაიშალა`));
}

function revalidateMovie(slug: string) {
  revalidatePath(`/film/${slug}`);
  revalidatePath('/');
  revalidatePath('/sitemap.xml');
  revalidatePath('/genre/[slug]', 'page');
  revalidatePath('/person/[slug]', 'page');
}

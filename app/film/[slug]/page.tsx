import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TitleView, { getTitle, titleMetadata } from '@/components/TitleView';

export const revalidate = 3600;
type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const m = await getTitle((await params).slug, 'movie');
  return m ? titleMetadata(m) : {};
}

export default async function FilmPage({ params }: Params) {
  const m = await getTitle((await params).slug, 'movie');
  if (!m) notFound();
  return <TitleView m={m} />;
}

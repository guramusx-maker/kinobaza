import type { Metadata } from 'next';
import ListPage from '@/components/ListPage';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  return {
    title: page > 1 ? `პოპულარული ფილმები — გვერდი ${page}` : 'პოპულარული ფილმები ქართულად',
    description: 'პოპულარული ფილმები: აღწერები ქართულად, მსახიობები, რეიტინგი და ტრეილერები.',
    alternates: { canonical: page > 1 ? `/films?page=${page}` : '/films' },
  };
}

export default async function Films({ searchParams }: Props) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  return <ListPage kind="movie" page={page} title="პოპულარული ფილმები" base="/films" />;
}

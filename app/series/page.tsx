import type { Metadata } from 'next';
import ListPage from '@/components/ListPage';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  return {
    title: page > 1 ? `პოპულარული სერიალები — გვერდი ${page}` : 'პოპულარული სერიალები ქართულად',
    description: 'პოპულარული სერიალები: აღწერები ქართულად, სეზონები, მსახიობები, რეიტინგი და ტრეილერები.',
    alternates: { canonical: page > 1 ? `/series?page=${page}` : '/series' },
  };
}

export default async function Series({ searchParams }: Props) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  return <ListPage kind="tv" page={page} title="პოპულარული სერიალები" base="/series" />;
}

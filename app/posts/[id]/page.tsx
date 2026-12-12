import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/store';
import { parsePagination } from '@/lib/pagination';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params, searchParams }: {
  params: { id: string };
  searchParams: { limit?: string; offset?: string };
}) {
  const { limit, offset } = parsePagination(searchParams);
  const post = await getPost(params.id);
  if (!post) notFound();

  return (
    <article className="card">
      <Link href={`/?limit=${limit}&offset=${offset}#posts`}>← К списку</Link>
      <h1>{post.title}</h1>
      <p className="muted">
        {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
      </p>
      <p>{post.body}</p>
    </article>
  );
}

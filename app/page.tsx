import Link from 'next/link';
import { PostForm } from '@/components/PostForm';
import { Pagination } from '@/components/Pagination';
import { parsePagination } from '@/lib/pagination';
import { listPostsPage } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: { limit?: string; offset?: string };
}) {
  const { items, total, limit, offset } = await listPostsPage(parsePagination(searchParams));

  return (
    <section>
      <h1>Блог</h1>
      <PostForm limit={limit} offset={offset} />

      {total === 0 ? (
        <p className="muted">Постов пока нет — создайте первый.</p>
      ) : items.length === 0 ? (
        <p>На этой странице нет записей. <Link href={`/?limit=${limit}`}>В начало</Link></p>
      ) : (
        <>
          <p id="posts" className="muted">Показано {offset + 1}–{offset + items.length} из {total}</p>
          <ul className="posts">
            {items.map((post) => (
              <li key={post.id} className="card">
                <Link href={`/posts/${post.id}?limit=${limit}&offset=${offset}`}>
                  <h3>{post.title}</h3>
                </Link>
                <p className="muted">
                  {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
                </p>
                <p>{post.body.slice(0, 160)}{post.body.length > 160 ? '…' : ''}</p>
              </li>
            ))}
          </ul>
          <Pagination limit={limit} offset={offset} total={total} />
        </>
      )}
    </section>
  );
}

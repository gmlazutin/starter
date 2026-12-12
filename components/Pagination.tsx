import Link from 'next/link';

type Props = { limit: number; offset: number; total: number };

export function Pagination({ limit, offset, total }: Props) {
  const href = (start: number) => `/?limit=${limit}&offset=${start}#posts`;
  const current = Math.floor(offset / limit) + 1;
  const pages = Math.ceil(total / limit);

  return (
    <nav className="pagination" aria-label="Страницы блога">
      {offset > 0 ? (
        <Link rel="prev" href={href(Math.max(0, offset - limit))}>← Назад</Link>
      ) : (
        <button disabled>← Назад</button>
      )}
      <span>Страница {current} из {pages}</span>
      {offset + limit < total ? (
        <Link rel="next" href={href(offset + limit)}>Вперёд →</Link>
      ) : (
        <button disabled>Вперёд →</button>
      )}
    </nav>
  );
}

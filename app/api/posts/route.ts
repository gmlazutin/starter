import { NextResponse } from 'next/server';
import { parsePost } from '@/lib/post-input';
import { parsePagination } from '@/lib/pagination';
import { createPost, listPostsPage } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;

  const page = parsePagination({
    limit: params.get('limit'),
    offset: params.get('offset'),
  });

  const result = await listPostsPage(page);

  return NextResponse.json(result, {
    headers: {
      'X-Total-Count': String(result.total),
    },
  });
}

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);

  const parsed = parsePost(raw);

  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: 400 }
    );
  }

  const post = await createPost(parsed.value);

  return NextResponse.json(post, {
    status: 201,
  });
}
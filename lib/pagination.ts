import { z } from 'zod';

const query = z.object({
  limit: z.coerce
    .number()
    .int()
    .positive()
    .catch(10)
    .transform(n => Math.min(n, 100)),

  offset: z.coerce
    .number()
    .int()
    .nonnegative()
    .safe()
    .catch(0),
});

export function parsePagination(input: {
  limit?: string | string[] | null;
  offset?: string | string[] | null;
}) {
  return query.parse({
    limit: typeof input.limit === 'string'
      ? input.limit
      : undefined,

    offset: typeof input.offset === 'string'
      ? input.offset
      : undefined,
  });
}
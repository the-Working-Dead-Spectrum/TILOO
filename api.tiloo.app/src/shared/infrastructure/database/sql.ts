import { Prisma } from '@prisma/client';

type SqlValue = Prisma.Sql['values'][number];

export const sql = Object.assign(
  (strings: TemplateStringsArray, ...values: SqlValue[]) =>
    Prisma.sql(strings, ...values),
  {
    join: (parts: Prisma.Sql[], separator: string) => Prisma.join(parts, separator),
    raw: (value: string) => Prisma.raw(value),
  },
);

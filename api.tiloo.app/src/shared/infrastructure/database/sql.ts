/**
 * Minimal SQL tag helper compatible with Prisma's `$queryRaw`.
 *
 * Builds a parameterised query using PostgreSQL-style placeholders ($1, $2, ...)
 * so that values are never interpolated raw into the SQL string (no SQL injection).
 * The returned object matches Prisma's `Sql` type: { query, values }.
 *
 * Supports nested Sql objects (produced by `sql.join`, `sql.raw`, or another
 * `sql` tag) interpolated inside a tag template: their placeholders are shifted
 * to avoid collisions with previously bound parameters.
 *
 * This avoids adding Prisma models for administration tables (option 2) while
 * still keeping typed, parameterised queries.
 */
export function sql(
  strings: TemplateStringsArray,
  ...values: unknown[]
): any {
  let query = '';
  const allValues: unknown[] = [];
  let paramIdx = 1;

  for (let i = 0; i < strings.length; i++) {
    query += strings[i];
    if (i < values.length) {
      const val = values[i];
      if (val !== null && typeof val === 'object' && 'raw' in val) {
        // Fragment SQL brut (identifiant, mot-clé): inséré tel quel, jamais paramétrisé.
        query += (val as { raw: string }).raw;
      } else if (isSqlObject(val)) {
        const nested = val as { query: string; values: unknown[] };
        const shifted = nested.query.replace(/\$(\d+)/g, (_m, n) =>
          `$${paramIdx + Number(n) - 1}`
        );
        query += shifted;
        allValues.push(...nested.values);
        paramIdx += nested.values.length;
      } else {
        query += `$${paramIdx++}`;
        allValues.push(val);
      }
    }
  }
  return { query, values: allValues };
}

function isSqlObject(val: unknown): val is { query: string; values: unknown[] } {
  return (
    val !== null &&
    typeof val === 'object' &&
    'query' in val &&
    'values' in val
  );
}

sql.join = (
  parts: Array<{ query: string; values: unknown[] } | { raw: string }>,
  separator: string,
): { query: string; values: unknown[] } => {
  let query = '';
  const values: unknown[] = [];
  for (let i = 0; i < parts.length; i++) {
    if (i > 0) {
      query += separator;
    }
    const part = parts[i];
    if ('raw' in part) {
      query += part.raw;
    } else {
      query += part.query;
      values.push(...part.values);
    }
  }
  return { query, values };
};

sql.raw = (s: string): { raw: string } => ({ raw: s });

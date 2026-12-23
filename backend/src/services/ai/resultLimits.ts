export interface LimitedRows<T> {
  rows: T[];
  totalCount: number;
}

export function limitRows<T>(
  allRows: T[],
  limit: number,
  {
    rank,
    groupKey,
  }: { rank?: (row: T) => number; groupKey?: (row: T) => string } = {},
): LimitedRows<T> {
  const groups = new Map<string, { rows: T[]; score: number }>();
  allRows.forEach((row, index) => {
    const key = groupKey ? groupKey(row) : String(index);
    const score = rank ? rank(row) : 0;
    const group = groups.get(key);
    if (group) {
      group.rows.push(row);
      group.score = Math.max(group.score, score);
    } else {
      groups.set(key, { rows: [row], score });
    }
  });

  const rows: T[] = [];
  for (const group of [...groups.values()].sort((a, b) => b.score - a.score)) {
    if (rows.length > 0 && rows.length + group.rows.length > limit) break;
    rows.push(...group.rows);
  }
  return { rows, totalCount: allRows.length };
}

export function limitNote(
  { rows, totalCount }: LimitedRows<unknown>,
  order: string,
  emptyHint: string,
): string {
  if (totalCount === 0) {
    return `NO ROWS MATCHED. This means no data was found for these exact filters, NOT that the count or rate is zero - never report it as zero. ${emptyHint}`;
  }
  if (rows.length === totalCount) return `All ${totalCount} rows are included.`;
  return `INCOMPLETE: showing ${rows.length} of ${totalCount} rows, ${order}. Tell the user the list is partial, and do not total or count these rows. Narrow the filters or raise "limit" to see more.`;
}

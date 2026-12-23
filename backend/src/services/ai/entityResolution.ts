import { getCohortDefinitions } from "#controllers/strategus/cohorts.js";
import { getDatasources } from "#controllers/strategus/dataSources.js";
import { getDbList } from "#controllers/strategus/dbList.js";
import type { DataSource, DbListEntry } from "#types/index.js";

const DB_LIST_SCHEMA = process.env["DB_LIST_SCHEMA"] ?? null;
const DEFAULT_SCHEMA = process.env["STRATEGUS_SCHEMA"] ?? "app";

export interface CohortMatch {
  cohortDefinitionId: number;
  cohortName: string;
}

export type MatchResult<T> =
  | { kind: "found"; item: T }
  | { kind: "ambiguous"; candidates: T[] }
  | { kind: "none" };

function matchCandidates<T>(
  items: T[],
  name: string,
  ...getNames: ((item: T) => string)[]
): MatchResult<T> {
  const needle = name.trim().toLowerCase();
  if (!needle) return { kind: "none" };
  for (const getName of getNames) {
    const exact = items.find((item) => getName(item).toLowerCase() === needle);
    if (exact) return { kind: "found", item: exact };
  }
  for (const getName of getNames) {
    const partial = items.filter((item) =>
      getName(item).toLowerCase().includes(needle),
    );
    if (partial.length === 1) return { kind: "found", item: partial[0]! };
    if (partial.length > 1) return { kind: "ambiguous", candidates: partial };
  }
  return { kind: "none" };
}

/** Joins matched-candidate names for an ambiguous-match error message. */
export function describeCandidates<T>(
  candidates: T[],
  getName: (item: T) => string,
): string {
  return candidates.map(getName).join(", ");
}

export async function resolveCohort(
  schema: string,
  name: string,
): Promise<MatchResult<CohortMatch>> {
  const rows = (await getCohortDefinitions({
    schema,
    slim: true,
  })) as unknown as CohortMatch[];
  return matchCandidates(rows, name, (r) => r.cohortName);
}

export async function resolveDataSource(
  schema: string,
  name: string,
): Promise<MatchResult<DataSource>> {
  const rows = await getDatasources({ schema });
  return matchCandidates(
    rows,
    name,
    (r) => r.cdmSourceName,
    (r) => r.cdmSourceAbbreviation,
  );
}

export async function listReleases(): Promise<
  Pick<DbListEntry, "schemaName" | "dbName">[]
> {
  if (DB_LIST_SCHEMA) {
    const rows = await getDbList({ listSchema: DB_LIST_SCHEMA });
    if (rows.length > 0) return rows;
  }
  return [{ schemaName: DEFAULT_SCHEMA, dbName: DEFAULT_SCHEMA }];
}

export async function resolveSchema(
  release: string,
): Promise<MatchResult<Pick<DbListEntry, "schemaName" | "dbName">>> {
  const rows = await listReleases();
  return matchCandidates(
    rows,
    release,
    (r) => r.schemaName,
    (r) => r.dbName,
  );
}

export async function resolveLatestSchema(): Promise<string> {
  const [latest] = await listReleases();
  return latest?.schemaName ?? DEFAULT_SCHEMA;
}

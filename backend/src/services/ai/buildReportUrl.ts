import { getReportEntry } from "#services/ai/reportRegistry.js";

export interface BuildReportUrlParams {
  sourceHint?: string | undefined;
  schema?: string | undefined;
  /** Exact cdm_source_key — skips default-source resolution in /goto entirely. */
  cdm?: string | undefined;
  /** Exact release_id — skips default-release resolution in /goto entirely. */
  release?: string | undefined;
  concept?: string | undefined;
  /** Strategus cohort_definition_id of the selected target — deep-links into Characterization.vue's target selection. */
  targetId?: number | undefined;
  /** Strategus analysis tab key (e.g. "riskFactors", "dechalRechal", "timeToEvent", "cohortIncidence") — matches ANALYSIS_DEFS keys in Characterization.vue. */
  tab?: string | undefined;
  /** Single outcome cohort_definition_id — used by every tab except cohortIncidence, which takes outcomeIds instead. */
  outcomeId?: number | undefined;
  /** Multiple outcome cohort_definition_ids — only read by the cohortIncidence tab. */
  outcomeIds?: number[] | undefined;
  /** Strategus database_id — only read by the riskFactors tab, to preselect a single data source. */
  databaseId?: string | undefined;
  databaseIds?: string[] | undefined;
  comparatorId?: number | undefined;
  dbThresh?: number | undefined;
  dbView?: number | undefined;
  ccView?: number | undefined;
  /** Exact TAR label (matches ARES's own TAR dropdown and qa_riskFactorFilters's "tar" field) — deep-links the riskFactors tab's time-at-risk selection. */
  tar?: string | undefined;
  /** Outcome washout days for the selected TAR — deep-links the riskFactors tab's washout selection. */
  washout?: number | undefined;
}

function getPublicUrl(): string {
  const url = process.env["ARES_PUBLIC_URL"];
  if (!url) {
    throw new Error(
      "ARES_PUBLIC_URL is not set — required to build ARES report links",
    );
  }
  return url.endsWith("/") ? url : `${url}/`;
}

export function buildReportUrl(
  reportId: string,
  params: BuildReportUrlParams = {},
): string {
  const entry = getReportEntry(reportId);
  if (!entry) {
    throw new Error(`buildReportUrl: unknown report id "${reportId}"`);
  }

  const base = getPublicUrl();

  if (entry.source === "strategus") {
    if (!params.schema) {
      throw new Error(
        `buildReportUrl: "schema" is required for strategus report "${reportId}"`,
      );
    }
    const queryParams: Record<string, string> = {
      schema: params.schema,
      report: "1",
    };
    if (params.targetId !== undefined)
      queryParams["targetId"] = String(params.targetId);
    if (params.tab) queryParams["tab"] = params.tab;
    if (params.outcomeIds?.length)
      queryParams["outcomeIds"] = params.outcomeIds.join(",");
    else if (params.outcomeId !== undefined)
      queryParams["outcomeId"] = String(params.outcomeId);
    if (params.databaseId) queryParams["databaseId"] = params.databaseId;
    if (params.databaseIds?.length)
      queryParams["databaseIds"] = params.databaseIds.join(",");
    for (const key of [
      "comparatorId",
      "dbThresh",
      "dbView",
      "ccView",
    ] as const) {
      if (params[key] !== undefined) queryParams[key] = String(params[key]);
    }
    if (params.tar) queryParams["tar"] = params.tar;
    if (params.washout !== undefined)
      queryParams["washout"] = String(params.washout);
    const query = new URLSearchParams(queryParams);
    return `${base}#/characterization?${query.toString()}`;
  }

  const queryParams: Record<string, string> = { ...entry.query };
  if (params.cdm) queryParams["cdm"] = params.cdm;
  if (params.concept) queryParams["concept"] = params.concept;
  if (params.release) queryParams["release"] = params.release;
  if (!params.cdm && params.sourceHint)
    queryParams["source"] = params.sourceHint;
  const query = Object.keys(queryParams).length
    ? `?${new URLSearchParams(queryParams).toString()}`
    : "";
  return `${base}#/goto/${entry.routeName}${query}`;
}

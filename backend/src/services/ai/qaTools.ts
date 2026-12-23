import { z } from "zod";
import {
  getBinaryRiskFactors,
  getContinuousRiskFactors,
  getCaseCounts,
  getCaseTargetCounts,
} from "#controllers/strategus/characterization/riskFactors.js";
import { getIncidenceRates } from "#controllers/strategus/characterization/incidence.js";
import {
  getDechallengeRechallenge,
  getDechallengeRechallengeFails,
} from "#controllers/strategus/characterization/dechallengeRechallenge.js";
import {
  getTimeToEvent,
  getTimeToEventSources,
} from "#controllers/strategus/characterization/timeToEvent.js";
import {
  getBinaryCaseSeries,
  getContinuousCaseSeries,
} from "#controllers/strategus/characterization/caseSeries.js";
import {
  getCharacterizationCohortBinary,
  getCharacterizationCohortContinuous,
} from "#controllers/strategus/characterization/cohortComparison.js";
import { getOutcomeDataAvailability } from "#controllers/strategus/characterization/outcomeAvailable.js";
import {
  getTargetTable,
  getOutcomeTable,
} from "#controllers/strategus/characterization/summaries.js";
import {
  resolveCohort,
  resolveDataSource,
  resolveSchema,
  resolveLatestSchema,
  listReleases,
  describeCandidates,
  type CohortMatch,
} from "#services/ai/entityResolution.js";
import {
  buildReportUrl,
  type BuildReportUrlParams,
} from "#services/ai/buildReportUrl.js";
import { limitNote, limitRows } from "#services/ai/resultLimits.js";
import {
  rankComparisonRow,
  toComparisonRows,
  type CovariateType,
} from "#services/ai/comparisonRows.js";
import {
  maskSuppressed,
  type SuppressibleFields,
} from "#services/ai/suppressedCounts.js";
import { detectSchemaVersion } from "#utils/schemaVersion.js";
import type {
  BinaryRiskFactorResult,
  CovariateRef,
  DataSource,
  IncidenceOptions,
  IncidenceRateResult,
  DeChallengeFailRow,
} from "#types/index.js";

/**
 * Carries a best-effort report link on failure, so a qa_* tool that errors
 * partway through (ambiguous/not-found cohort, no data for this combination,
 * etc.) can still point the user at whatever report page is already
 * resolvable from the context gathered before the failure - schema-only if
 * that's all we have, schema+target+tab if we got further. Callers build
 * this incrementally via a local `ctx` object updated as each entity
 * resolves, then pass it to `toQaToolError` in a catch block.
 */
export class QaToolError extends Error {
  constructor(
    message: string,
    public readonly sourceUrl?: string | undefined,
  ) {
    super(message);
    this.name = "QaToolError";
  }
}

function bestEffortLink(ctx: BuildReportUrlParams): string | undefined {
  if (!ctx.schema) return undefined;
  try {
    return buildReportUrl("characterizationHome", ctx);
  } catch {
    return undefined;
  }
}

function toQaToolError(error: unknown, ctx: BuildReportUrlParams): QaToolError {
  if (error instanceof QaToolError) return error;
  const message = error instanceof Error ? error.message : String(error);
  return new QaToolError(message, bestEffortLink(ctx));
}

async function resolveSchemaForQuestion(release?: string): Promise<string> {
  if (release) {
    const match = await resolveSchema(release);
    if (match.kind === "found") return match.item.schemaName;
    if (match.kind === "ambiguous") {
      throw new Error(
        `Multiple releases match "${release}": ${describeCandidates(match.candidates, (d) => d.schemaName)}. Please specify which one.`,
      );
    }
    const available = describeCandidates(
      await listReleases(),
      (d) => `${d.dbName} (${d.schemaName})`,
    );
    throw new Error(
      `No release matches "${release}". Available releases: ${available}. Ask the user which one they want instead of substituting another release.`,
    );
  }
  return resolveLatestSchema();
}

async function requireCohort(
  schema: string,
  name: string,
  role: string,
): Promise<CohortMatch> {
  const match = await resolveCohort(schema, name);
  if (match.kind === "found") return match.item;
  if (match.kind === "ambiguous") {
    throw new Error(
      `Multiple cohorts match "${name}" for ${role}: ${describeCandidates(match.candidates, (c) => c.cohortName)}. Please specify which one.`,
    );
  }
  throw new Error(
    `No cohort matching "${name}" found for ${role} in release ${schema}.`,
  );
}

async function requireDataSource(
  schema: string,
  name: string,
): Promise<DataSource> {
  const match = await resolveDataSource(schema, name);
  if (match.kind === "found") return match.item;
  if (match.kind === "ambiguous") {
    throw new Error(
      `Multiple data sources match "${name}": ${describeCandidates(match.candidates, (d) => d.cdmSourceName)}. Please specify which one.`,
    );
  }
  throw new Error(
    `No data source matching "${name}" found in release ${schema}.`,
  );
}

const targetArg = (example: string) =>
  z.string().describe(`Target cohort/condition name, e.g. '${example}'`);
function outcomeArg(
  example: string,
  optional: true,
): z.ZodOptional<z.ZodString>;
function outcomeArg(example: string, optional: false): z.ZodString;
function outcomeArg(example: string, optional: boolean) {
  const base = z
    .string()
    .describe(`Outcome cohort/condition name, e.g. '${example}'`);
  return optional
    ? base
        .optional()
        .describe(
          `Outcome cohort/condition name, e.g. '${example}'. Omit to include all outcomes.`,
        )
    : base;
}
const sourceArg = z
  .string()
  .optional()
  .describe(
    "Data source name to filter to, e.g. 'Optum'. Omit to include all sources.",
  );
const releaseArg = z
  .string()
  .optional()
  .describe(
    "Release/schema name, e.g. '2024-Q3'. Omit to use the most recent release.",
  );
const TAR_COMPONENT_NOTE =
  "Copy from the chosen qa_riskFactorFilters option; pass all four TAR values together.";
const riskWindowStartArg = z
  .number()
  .int()
  .optional()
  .describe(
    `Time-at-risk window start, in days relative to the anchor. ${TAR_COMPONENT_NOTE}`,
  );
const riskWindowEndArg = z
  .number()
  .int()
  .optional()
  .describe(
    `Time-at-risk window end, in days relative to the anchor. ${TAR_COMPONENT_NOTE}`,
  );
const startAnchorArg = z
  .string()
  .optional()
  .describe(
    `Time-at-risk start anchor, e.g. 'cohort start'. ${TAR_COMPONENT_NOTE}`,
  );
const endAnchorArg = z
  .string()
  .optional()
  .describe(
    `Time-at-risk end anchor, e.g. 'cohort start'. ${TAR_COMPONENT_NOTE}`,
  );
const unfilteredConfirmedArg = z
  .boolean()
  .optional()
  .describe(
    "Set true ONLY if the user explicitly said they want every combination unfiltered. Without it, a call with no filters is rejected.",
  );
const covariateTypeArg = z
  .enum(["binary", "continuous"])
  .optional()
  .describe(
    "'binary' (default) for yes/no covariates such as conditions, drugs or age groups; 'continuous' for numeric ones such as lab values or scores.",
  );
const minPriorObservationArg = z
  .number()
  .int()
  .optional()
  .describe(
    "Days of required prior observation. Omit it at first; if the release has several settings the call is rejected with the list, so the user can pick.",
  );
const DEFAULT_MIN_THRESHOLD = 0.01;
const COVARIATE_ROW_LIMIT = 25;
const STRATA_ROW_LIMIT = 50;
const HISTOGRAM_ROW_LIMIT = 100;
const FAIL_CASE_ROW_LIMIT = 50;
const limitArg = (defaultLimit: number) =>
  z
    .number()
    .int()
    .min(1)
    .max(500)
    .optional()
    .describe(`Max rows to return, default ${defaultLimit}.`);

/**
 * Server-side gate mirroring the "ask the user before returning everything"
 * policy that tool descriptions alone can't reliably enforce on weaker
 * models - a model that skips straight to calling this tool without
 * narrowing (or asking) gets a hard rejection with next steps, not a
 * best-effort warning buried in a "note" field it may not read.
 */
function requireNarrowedOrConfirmed(
  narrowed: boolean,
  unfilteredConfirmed: boolean | undefined,
  nextStepsHint: string,
): void {
  if (narrowed || unfilteredConfirmed) return;
  throw new Error(
    `No filter was given and unfilteredConfirmed was not set, so this call was rejected instead of returning every combination (which would mix different databases and settings together). ${nextStepsHint} - OR, only if the user has already explicitly said they want everything unfiltered, re-call this exact request with unfilteredConfirmed: true.`,
  );
}

const MAX_COMPARED_SOURCES = 50;

export const qaToolSchemas = {
  qa_riskFactorFilters: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", true),
    release: releaseArg,
  },
  qa_binaryRiskFactors: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", false),
    source: sourceArg,
    riskWindowStart: riskWindowStartArg,
    riskWindowEnd: riskWindowEndArg,
    startAnchor: startAnchorArg,
    endAnchor: endAnchorArg,
    unfilteredConfirmed: unfilteredConfirmedArg,
    limit: limitArg(COVARIATE_ROW_LIMIT),
    release: releaseArg,
  },
  qa_continuousRiskFactors: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", false),
    source: sourceArg,
    riskWindowStart: riskWindowStartArg,
    riskWindowEnd: riskWindowEndArg,
    startAnchor: startAnchorArg,
    endAnchor: endAnchorArg,
    unfilteredConfirmed: unfilteredConfirmedArg,
    limit: limitArg(COVARIATE_ROW_LIMIT),
    release: releaseArg,
  },
  qa_incidenceRates: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", true),
    source: sourceArg,
    subgroup: z
      .string()
      .optional()
      .describe(
        "Subgroup name to filter to, if this release defines one, e.g. a comorbidity subgroup. Omit to include all subgroups.",
      ),
    ageGroup: z
      .string()
      .optional()
      .describe(
        "Age group name to filter to, e.g. '18-24'. Omit to include all age groups.",
      ),
    gender: z
      .string()
      .optional()
      .describe("Gender name to filter to. Omit to include all genders."),
    startYear: z
      .number()
      .int()
      .optional()
      .describe("Calendar start year to filter to. Omit to include all years."),
    unfilteredConfirmed: unfilteredConfirmedArg,
    limit: limitArg(STRATA_ROW_LIMIT),
    release: releaseArg,
  },
  qa_caseCounts: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", true),
    source: sourceArg,
    riskWindowStart: riskWindowStartArg,
    riskWindowEnd: riskWindowEndArg,
    startAnchor: startAnchorArg,
    endAnchor: endAnchorArg,
    release: releaseArg,
  },
  qa_caseTargetCounts: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", true),
    source: sourceArg,
    release: releaseArg,
  },
  qa_binaryCaseSeries: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", false),
    source: sourceArg,
    riskWindowStart: riskWindowStartArg,
    riskWindowEnd: riskWindowEndArg,
    startAnchor: startAnchorArg,
    endAnchor: endAnchorArg,
    unfilteredConfirmed: unfilteredConfirmedArg,
    limit: limitArg(COVARIATE_ROW_LIMIT),
    release: releaseArg,
  },
  qa_continuousCaseSeries: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", false),
    source: sourceArg,
    riskWindowStart: riskWindowStartArg,
    riskWindowEnd: riskWindowEndArg,
    startAnchor: startAnchorArg,
    endAnchor: endAnchorArg,
    unfilteredConfirmed: unfilteredConfirmedArg,
    limit: limitArg(COVARIATE_ROW_LIMIT),
    release: releaseArg,
  },
  qa_dechallengeRechallenge: {
    target: targetArg("a drug exposure cohort"),
    outcome: outcomeArg("acute liver injury", true),
    source: sourceArg,
    release: releaseArg,
  },
  qa_dechallengeRechallengeFails: {
    target: targetArg("a drug exposure cohort"),
    outcome: outcomeArg("acute liver injury", false),
    source: z
      .string()
      .describe("Data source name, e.g. 'Optum' - required for this analysis."),
    release: releaseArg,
    stopInterval: z
      .number()
      .int()
      .optional()
      .describe(
        "Dechallenge stop interval in days, if a specific one is known (e.g. from a prior qa_dechallengeRechallenge result). Omit to auto-pick the most substantial one available.",
      ),
    evaluationWindow: z
      .number()
      .int()
      .optional()
      .describe(
        "Dechallenge evaluation window in days, if a specific one is known. Omit to auto-pick the most substantial one available.",
      ),
    limit: limitArg(FAIL_CASE_ROW_LIMIT),
  },
  qa_timeToEventSources: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", true),
    release: releaseArg,
  },
  qa_timeToEvent: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", true),
    source: sourceArg,
    unfilteredConfirmed: unfilteredConfirmedArg,
    limit: limitArg(HISTOGRAM_ROW_LIMIT),
    release: releaseArg,
  },
  qa_databaseComparison: {
    target: targetArg("diabetes"),
    sources: z
      .array(z.string())
      .max(MAX_COMPARED_SOURCES)
      .optional()
      .describe(
        "Two or more data source names to compare. If the user has not named them, omit this to get the list of available ones.",
      ),
    covariateType: covariateTypeArg,
    minThreshold: z
      .number()
      .min(0)
      .max(1)
      .optional()
      .describe(
        `Hide covariates rarer than this proportion, default ${DEFAULT_MIN_THRESHOLD} (1%).`,
      ),
    minPriorObservation: minPriorObservationArg,
    limit: limitArg(COVARIATE_ROW_LIMIT),
    release: releaseArg,
  },
  qa_cohortComparison: {
    target: targetArg("diabetes"),
    comparator: z
      .string()
      .describe("Name of the second cohort to compare the target with."),
    source: z
      .string()
      .optional()
      .describe(
        "Data source name. If the user has not named one, omit this to get the list of available ones.",
      ),
    covariateType: covariateTypeArg,
    minPriorObservation: minPriorObservationArg,
    limit: limitArg(COVARIATE_ROW_LIMIT),
    release: releaseArg,
  },
  qa_outcomeDataAvailability: {
    target: targetArg("diabetes"),
    outcome: outcomeArg("myocardial infarction", false),
    release: releaseArg,
  },
  list_characterization_cohorts: {
    search: z
      .string()
      .optional()
      .describe(
        "Filter cohorts by a substring of their name, e.g. 'diabetes'. Omit to list all cohorts.",
      ),
    release: releaseArg,
  },
  list_characterization_outcomes: {
    target: targetArg("diabetes"),
    release: releaseArg,
  },
};

const RISK_WINDOW_EMPTY_HINT =
  "Call qa_riskFactorFilters to see which database and time-at-risk combinations have data for this target/outcome.";

const OUTCOME_EMPTY_HINT =
  "Call list_characterization_outcomes to see which outcomes have data for this target.";

const emptyNote = (hint: string) =>
  limitNote({ rows: [], totalCount: 0 }, "", hint);

function riskWindowNote(filters: {
  source?: string | undefined;
  riskWindowStart?: number | undefined;
  riskWindowEnd?: number | undefined;
  startAnchor?: string | undefined;
  endAnchor?: string | undefined;
}): string {
  const missing = [
    ...(filters.source ? [] : ["data source"]),
    ...(filters.riskWindowStart !== undefined &&
    filters.riskWindowEnd !== undefined &&
    filters.startAnchor &&
    filters.endAnchor
      ? []
      : ["time-at-risk window"]),
  ];
  const repeats =
    "The same item can still appear more than once if rows differ in outcomeWashoutDays or minPriorObservation.";
  return missing.length === 0
    ? `Results are narrowed to one data source and one time-at-risk window. ${repeats}`
    : `Results are NOT narrowed to a single ${missing.join(" or ")}, so the same item can appear once per combination - always say which combination a number belongs to, and never add them up. ${repeats}`;
}

function caseSeriesGroupKey(row: {
  databaseId: string;
  covariateId: number;
  minPriorObservation: number;
  outcomeWashoutDays: number;
  riskWindowStart: number;
  riskWindowEnd: number;
  startAnchor: string;
  endAnchor: string;
}): string {
  return [
    row.databaseId,
    row.covariateId,
    row.minPriorObservation,
    row.outcomeWashoutDays,
    row.riskWindowStart,
    row.riskWindowEnd,
    row.startAnchor,
    row.endAnchor,
  ].join("|");
}

const INCIDENCE_STRATA = [
  "subgroupName",
  "ageGroupName",
  "genderName",
  "startYear",
] as const;

function countOverallStrata(row: IncidenceRateResult): number {
  return INCIDENCE_STRATA.filter((key) =>
    ["Any", "All"].includes(String(row[key])),
  ).length;
}

async function describeIncidenceStrata(
  options: IncidenceOptions,
): Promise<string> {
  const rows = await getIncidenceRates(options);
  if (rows.length === 0) {
    return `There is no incidence data at all for this target/outcome/data source. ${OUTCOME_EMPTY_HINT}`;
  }
  const values = INCIDENCE_STRATA.map((key) => {
    const distinct = [...new Set(rows.map((r) => String(r[key])))].sort();
    return `${key}: ${distinct.join(", ")}`;
  });
  return `Values that exist for this target/outcome/data source - ${values.join("; ")}.`;
}

// Interpretation notes grounded in OHDSI Characterization package methodology
// (ohdsi.github.io/Characterization) - see each note for the specific claim it
// corrects. These exist to stop the calling model from over-interpreting
// unadjusted descriptive/associational statistics as causal findings.
const SMD_INTERPRETATION =
  '"SMD"/"absSMD" (standardized mean difference) measures how much a covariate differs between those two groups - by common convention |SMD| around 0.1 or higher is treated as a meaningfully large difference, but this is confounded and unadjusted: a large SMD means the covariate and the outcome co-occur more/less than expected in this data, NOT that the covariate causes the outcome. Never phrase a result as "X causes Y" or "X is a risk factor that leads to Y" - phrase it as "X is associated with Y in this data" or "people who had Y were more/less likely to also have X".';

const BINARY_RISK_FACTOR_INTERPRETATION = `This is an unadjusted, descriptive association, not a causal effect. "caseAverage" describes the target cohort members who HAD the outcome during the time-at-risk window; "nonCaseAverage" describes target members who did NOT. ${SMD_INTERPRETATION}`;

async function continuousRiskFactorInterpretation(
  schema: string,
): Promise<string> {
  const comparison =
    (await detectSchemaVersion(schema)) === "v2"
      ? 'the "target*" fields describe ONLY target members who did NOT have the outcome (non-cases), even though ARES labels them "Target"'
      : 'the "target*" fields describe the WHOLE target cohort, including the people who had the outcome - never call this group "non-cases" or "people without the outcome"';
  return `This is an unadjusted, descriptive association, not a causal effect. The "case*" fields describe the target cohort members who HAD the outcome during the time-at-risk window; ${comparison}. ${SMD_INTERPRETATION}`;
}

const CASE_COUNT_FIELDS: SuppressibleFields = {
  counts: ["rowCount", "personCount", "withoutExcludedPersonCount"],
};

function restoreSuppressedCaseCount({
  suppressedCaseCount,
  ...row
}: BinaryRiskFactorResult) {
  return suppressedCaseCount === undefined
    ? row
    : { ...row, caseCount: -suppressedCaseCount, caseAverage: -1 };
}

async function binaryRiskFactorFields(
  schema: string,
): Promise<SuppressibleFields> {
  const isV2 = (await detectSchemaVersion(schema)) === "v2";
  const nonCaseCounts = ["nonCasePersonCount", "nonCaseCount"];
  return {
    counts: ["casePersonCount", "caseCount", ...(isV2 ? nonCaseCounts : [])],
    ratios: ["caseAverage", ...(isV2 ? ["nonCaseAverage"] : [])],
    calculated: isV2 ? [] : [...nonCaseCounts, "nonCaseAverage"],
  };
}

const INCIDENCE_INTERPRETATION =
  'incidenceProportionP100p and incidenceRateP100py are NOT the same number and must not be used interchangeably. incidenceProportionP100p = (100 x person_outcomes) / persons_at_risk - the plain proportion of at-risk people who had the outcome, per 100 people. incidenceRateP100py = (100 x outcomes) / (person_days / 365.25) - a rate per 100 person-YEARS of follow-up, normalized for how long people were actually observed. When reporting a number, say explicitly which one it is ("X per 100 people" vs "X per 100 person-years") - do not say "X% of people" for incidenceRateP100py, and do not call incidenceProportionP100p a "rate". Both reflect only this database/release, not a general population.';

const DECHALLENGE_RECHALLENGE_INTERPRETATION =
  'This is a pharmacovigilance signal-detection heuristic (in the spirit of dechallenge/rechallenge causality assessment), not proof that the exposure causes the outcome. dechallengeAttempt/dechallengeSuccess/dechallengeFail count how often the exposure was stopped within dechallengeStopInterval days of the outcome, and whether the outcome then resolved (success) or persisted (fail). rechallengeAttempt/rechallengeSuccess/rechallengeFail count how often, after stopping, the exposure was restarted, and whether the outcome recurred within dechallengeEvaluationWindow days of restart - a rechallengeFail (recurrence after restart) is a stronger observational signal than dechallenge alone, but is still an unadjusted count in this data, not a formal causality score, and can be confounded by the underlying condition itself. Report counts/percentages descriptively ("rechallenge failed N times out of M attempts"), never as "this drug causes X".';

const CASE_SERIES_INTERPRETATION =
  'This describes ONLY people who had the outcome during the time-at-risk - unlike qa_binaryRiskFactors/qa_continuousRiskFactors there is NO non-case comparison group here, so it cannot show association or risk, only what the case group looked like. Each covariate is reported for three separate time phases relative to the outcome: "Before" (the casePreTargetDuration days before target cohort entry), "During" (between target cohort entry and the outcome), and "After" (the casePostOutcomeDuration days after the outcome). "sumValue"/"averageValue" (binary) and the count/min/max/average/median/percentile fields (continuous) describe prevalence or distribution within that phase alone, not a change from a baseline or a comparison to another cohort. Never describe a covariate here as "associated with" or "a risk factor for" the outcome - that claim requires qa_binaryRiskFactors/qa_continuousRiskFactors instead. Use this tool for descriptive questions like "what did patients typically have/take/experience before, during, and after this outcome."';

const TIME_TO_EVENT_INTERPRETATION =
  "This is a descriptive distribution of WHEN the outcome tends to occur relative to target cohort entry (timeToEvent = a time bucket in timeScale units, numEvents = how many outcome occurrences fell in that bucket) - it is not a survival curve, hazard estimate, or risk-over-time model, and it does not imply the target cohort caused the outcome or explain why the timing pattern exists.";

const DATABASE_SCOPE_NOTE =
  "Reflects only the specific database/release queried, not a generalizable population estimate - composition, coding practices, and follow-up differ across data sources.";

const joinNotes = (...parts: string[]) => parts.join(" ");

/**
 * Same label format as ARES's own TAR dropdown (and qa_riskFactorFilters's
 * "tar" field) - used both to show the user a choice and to deep-link
 * riskFactors-tab report URLs back to the exact TAR that was queried
 * (RiskFactors.vue reads this back out of the "tar" query param verbatim).
 */
function formatTarLabel(
  startAnchor: string,
  riskWindowStart: number,
  endAnchor: string,
  riskWindowEnd: number,
): string {
  return `(${startAnchor} + ${riskWindowStart}) - (${endAnchor} + ${riskWindowEnd})`;
}

/**
 * Cheap discovery query for the risk-window/anchor/data-source combinations
 * that actually have data for a target/outcome - reuses getCaseCounts, which
 * returns one row per combination with no per-covariate blow-up (unlike
 * getBinaryRiskFactors/getContinuousRiskFactors), so this is safe to call
 * unnarrowed. Lets the calling model present real choices to the user
 * instead of guessing risk-window/anchor values or defaulting to "everything".
 */
export async function getRiskFactorFiltersAnswer({
  target,
  outcome,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "riskFactors";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    }

    const rows = await getCaseCounts({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
      databaseIds: null,
      riskWindowStart: null,
      riskWindowEnd: null,
      startAnchor: null,
      endAnchor: null,
    });

    const masked = maskSuppressed(rows, CASE_COUNT_FIELDS);

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      schema,
      note: joinNotes(
        "Each option is a combination that has actual data for this target/outcome, with the person count it covers. Present these to the user in the SAME terms the ARES app itself uses - Database, Washout, and TAR (time-at-risk) - not as raw riskWindowStart/riskWindowEnd/startAnchor/endAnchor fields, which are internal values the app never shows a user directly; \"tar\" is the exact label ARES's own TAR dropdown would show for this combination. Washout is informational context about the outcome (it is not itself a query filter - the backend does not narrow by washout, unlike database and TAR). minPriorObservation (days of required prior observation) is likewise informational - mention it when two options otherwise look the same. Once the user picks a database + TAR, pass that option's riskWindowStart/riskWindowEnd/startAnchor/endAnchor/source into qa_binaryRiskFactors, qa_continuousRiskFactors, or qa_caseCounts.",
        ...(masked.note ? [masked.note] : []),
      ),
      options: rows.map((r, index) => ({
        source: r.databaseName,
        tar: formatTarLabel(
          r.startAnchor,
          r.riskWindowStart,
          r.endAnchor,
          r.riskWindowEnd,
        ),
        washout: r.outcomeWashoutDays,
        minPriorObservation: r.minPriorObservation,
        riskWindowStart: r.riskWindowStart,
        riskWindowEnd: r.riskWindowEnd,
        startAnchor: r.startAnchor,
        endAnchor: r.endAnchor,
        personCount: masked.rows[index]?.["personCount"],
      })),
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getBinaryRiskFactorsAnswer({
  target,
  outcome,
  source,
  riskWindowStart,
  riskWindowEnd,
  startAnchor,
  endAnchor,
  unfilteredConfirmed,
  limit = COVARIATE_ROW_LIMIT,
  release,
}: {
  target: string;
  outcome: string;
  source?: string | undefined;
  riskWindowStart?: number | undefined;
  riskWindowEnd?: number | undefined;
  startAnchor?: string | undefined;
  endAnchor?: string | undefined;
  unfilteredConfirmed?: boolean | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "riskFactors";
    const outcomeMatch = await requireCohort(schema, outcome, "outcome");
    ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const databaseIds = sourceMatch ? [sourceMatch.databaseId] : null;
    const narrowed =
      !!sourceMatch ||
      riskWindowStart !== undefined ||
      riskWindowEnd !== undefined ||
      !!startAnchor ||
      !!endAnchor;
    requireNarrowedOrConfirmed(
      narrowed,
      unfilteredConfirmed,
      "Call qa_riskFactorFilters to see the real risk-window/anchor/data-source options for this target/outcome, then ask the user which they want and re-call with those values",
    );
    if (
      startAnchor &&
      endAnchor &&
      riskWindowStart !== undefined &&
      riskWindowEnd !== undefined
    ) {
      ctx.tar = formatTarLabel(
        startAnchor,
        riskWindowStart,
        endAnchor,
        riskWindowEnd,
      );
    }

    const result = await getBinaryRiskFactors({
      schema,
      targetId: targetMatch.cohortDefinitionId,
      outcomeId: outcomeMatch.cohortDefinitionId,
      databaseIds,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
    });
    const limited = limitRows(result ?? [], limit, {
      rank: (r) => r.absSMD,
    });
    // Best-effort - the backend doesn't filter by washout (it's fixed per
    // outcome/TAR, not user-selectable), so take it from whatever the query
    // actually returned rather than asking the caller to supply it.
    if (result?.[0]) ctx.washout = result[0].outcomeWashoutDays;

    const masked = maskSuppressed(
      limited.rows.map(restoreSuppressedCaseCount),
      await binaryRiskFactorFields(schema),
    );

    return {
      target: targetMatch.cohortName,
      outcome: outcomeMatch.cohortName,
      source: sourceMatch?.cdmSourceName ?? null,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
      schema,
      note: joinNotes(
        limitNote(limited, "largest absSMD first", RISK_WINDOW_EMPTY_HINT),
        riskWindowNote({
          source,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
        BINARY_RISK_FACTOR_INTERPRETATION,
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      totalCount: limited.totalCount,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getContinuousRiskFactorsAnswer({
  target,
  outcome,
  source,
  riskWindowStart,
  riskWindowEnd,
  startAnchor,
  endAnchor,
  unfilteredConfirmed,
  limit = COVARIATE_ROW_LIMIT,
  release,
}: {
  target: string;
  outcome: string;
  source?: string | undefined;
  riskWindowStart?: number | undefined;
  riskWindowEnd?: number | undefined;
  startAnchor?: string | undefined;
  endAnchor?: string | undefined;
  unfilteredConfirmed?: boolean | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "riskFactors";
    const outcomeMatch = await requireCohort(schema, outcome, "outcome");
    ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const databaseIds = sourceMatch ? [sourceMatch.databaseId] : null;
    const narrowed =
      !!sourceMatch ||
      riskWindowStart !== undefined ||
      riskWindowEnd !== undefined ||
      !!startAnchor ||
      !!endAnchor;
    requireNarrowedOrConfirmed(
      narrowed,
      unfilteredConfirmed,
      "Call qa_riskFactorFilters to see the real risk-window/anchor/data-source options for this target/outcome, then ask the user which they want and re-call with those values",
    );
    if (
      startAnchor &&
      endAnchor &&
      riskWindowStart !== undefined &&
      riskWindowEnd !== undefined
    ) {
      ctx.tar = formatTarLabel(
        startAnchor,
        riskWindowStart,
        endAnchor,
        riskWindowEnd,
      );
    }

    const result = await getContinuousRiskFactors({
      schema,
      targetId: targetMatch.cohortDefinitionId,
      outcomeId: outcomeMatch.cohortDefinitionId,
      databaseIds,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
    });
    const limited = limitRows(result ?? [], limit, {
      rank: (r) => r.absSMD,
    });
    // Best-effort - the backend doesn't filter by washout (it's fixed per
    // outcome/TAR, not user-selectable), so take it from whatever the query
    // actually returned rather than asking the caller to supply it.
    if (result?.[0]) ctx.washout = result[0].outcomeWashoutDays;

    const masked = maskSuppressed(limited.rows, {
      counts: ["caseCountValue", "targetCountValue"],
    });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeMatch.cohortName,
      source: sourceMatch?.cdmSourceName ?? null,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
      schema,
      note: joinNotes(
        limitNote(limited, "largest absSMD first", RISK_WINDOW_EMPTY_HINT),
        riskWindowNote({
          source,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
        await continuousRiskFactorInterpretation(schema),
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      totalCount: limited.totalCount,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getIncidenceRatesAnswer({
  target,
  outcome,
  source,
  subgroup,
  ageGroup,
  gender,
  startYear,
  unfilteredConfirmed,
  limit = STRATA_ROW_LIMIT,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  source?: string | undefined;
  subgroup?: string | undefined;
  ageGroup?: string | undefined;
  gender?: string | undefined;
  startYear?: number | undefined;
  unfilteredConfirmed?: boolean | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "cohortIncidence";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeIds = outcomeIds;
    }
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const narrowed =
      !!sourceMatch ||
      !!subgroup ||
      !!ageGroup ||
      !!gender ||
      startYear !== undefined;
    requireNarrowedOrConfirmed(
      narrowed,
      unfilteredConfirmed,
      "Ask the user which data source (and subgroup/age group/gender/year, if this release stratifies by them) they want, then re-call with those values",
    );

    const result = await getIncidenceRates({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
      databaseIds: sourceMatch ? [sourceMatch.databaseId] : null,
      subgroupName: subgroup ?? null,
      ageGroupName: ageGroup ?? null,
      genderName: gender ?? null,
      startYear: startYear ?? null,
    });

    const limited = limitRows(result, limit, { rank: countOverallStrata });
    const emptyHint =
      result.length === 0
        ? await describeIncidenceStrata({
            schema,
            targetIds: [targetMatch.cohortDefinitionId],
            outcomeIds,
            databaseIds: sourceMatch ? [sourceMatch.databaseId] : null,
          })
        : "";

    const masked = maskSuppressed(limited.rows, {
      counts: [
        "personsAtRiskPe",
        "personsAtRisk",
        "personDaysPe",
        "personDays",
        "personOutcomesPe",
        "personOutcomes",
        "outcomesPe",
        "outcomes",
      ],
      ratios: ["incidenceProportionP100p", "incidenceRateP100py"],
    });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      source: sourceMatch?.cdmSourceName ?? null,
      subgroup: subgroup ?? null,
      ageGroup: ageGroup ?? null,
      gender: gender ?? null,
      startYear: startYear ?? null,
      schema,
      note: joinNotes(
        limitNote(limited, "least stratified (overall) rows first", emptyHint),
        narrowed
          ? "Results are narrowed to the requested data source/subgroup/age group/gender/start year."
          : "Results are not narrowed to a single data source, subgroup, age group, gender, or calendar year - they cover every combination this release computes, so more than one row is expected, not a bug, and the result set can be large for a release with heavy stratification. If the user hasn't said which they want, ask before assuming they want everything.",
        INCIDENCE_INTERPRETATION,
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      totalCount: limited.totalCount,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getCaseCountsAnswer({
  target,
  outcome,
  source,
  riskWindowStart,
  riskWindowEnd,
  startAnchor,
  endAnchor,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  source?: string | undefined;
  riskWindowStart?: number | undefined;
  riskWindowEnd?: number | undefined;
  startAnchor?: string | undefined;
  endAnchor?: string | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "riskFactors";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    }
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const databaseIds = sourceMatch ? [sourceMatch.databaseId] : null;
    if (
      startAnchor &&
      endAnchor &&
      riskWindowStart !== undefined &&
      riskWindowEnd !== undefined
    ) {
      ctx.tar = formatTarLabel(
        startAnchor,
        riskWindowStart,
        endAnchor,
        riskWindowEnd,
      );
    }

    const result = await getCaseCounts({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
      databaseIds,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
    });
    // Best-effort - the backend doesn't filter by washout (it's fixed per
    // outcome/TAR, not user-selectable), so take it from whatever the query
    // actually returned rather than asking the caller to supply it.
    if (result?.[0]) ctx.washout = result[0].outcomeWashoutDays;

    const masked = maskSuppressed(result, CASE_COUNT_FIELDS);

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      source: sourceMatch?.cdmSourceName ?? null,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
      schema,
      note: joinNotes(
        ...(result.length === 0 ? [emptyNote(RISK_WINDOW_EMPTY_HINT)] : []),
        riskWindowNote({
          source,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getCaseTargetCountsAnswer({
  target,
  outcome,
  source,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  source?: string | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "riskFactors";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    }
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const databaseIds = sourceMatch ? [sourceMatch.databaseId] : null;

    const result = await getCaseTargetCounts({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
      databaseIds,
    });

    const masked = maskSuppressed(result, CASE_COUNT_FIELDS);

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      source: sourceMatch?.cdmSourceName ?? null,
      schema,
      note: joinNotes(
        ...(result.length === 0 ? [emptyNote(OUTCOME_EMPTY_HINT)] : []),
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getBinaryCaseSeriesAnswer({
  target,
  outcome,
  source,
  riskWindowStart,
  riskWindowEnd,
  startAnchor,
  endAnchor,
  unfilteredConfirmed,
  limit = COVARIATE_ROW_LIMIT,
  release,
}: {
  target: string;
  outcome: string;
  source?: string | undefined;
  riskWindowStart?: number | undefined;
  riskWindowEnd?: number | undefined;
  startAnchor?: string | undefined;
  endAnchor?: string | undefined;
  unfilteredConfirmed?: boolean | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "caseSeries";
    const outcomeMatch = await requireCohort(schema, outcome, "outcome");
    ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const databaseIds = sourceMatch ? [sourceMatch.databaseId] : null;
    const narrowed =
      !!sourceMatch ||
      riskWindowStart !== undefined ||
      riskWindowEnd !== undefined ||
      !!startAnchor ||
      !!endAnchor;
    requireNarrowedOrConfirmed(
      narrowed,
      unfilteredConfirmed,
      "Call qa_riskFactorFilters to see the real risk-window/anchor/data-source options for this target/outcome, then ask the user which they want and re-call with those values",
    );
    if (
      startAnchor &&
      endAnchor &&
      riskWindowStart !== undefined &&
      riskWindowEnd !== undefined
    ) {
      ctx.tar = formatTarLabel(
        startAnchor,
        riskWindowStart,
        endAnchor,
        riskWindowEnd,
      );
    }

    const result = await getBinaryCaseSeries({
      schema,
      targetId: targetMatch.cohortDefinitionId,
      outcomeId: outcomeMatch.cohortDefinitionId,
      databaseIds,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
    });
    const limited = limitRows(result, limit, {
      rank: (r) => r.averageValue,
      groupKey: caseSeriesGroupKey,
    });
    // Best-effort - the backend doesn't filter by washout (it's fixed per
    // outcome/TAR, not user-selectable), so take it from whatever the query
    // actually returned rather than asking the caller to supply it.
    if (result?.[0]) ctx.washout = result[0].outcomeWashoutDays;

    const masked = maskSuppressed(limited.rows, {
      counts: ["sumValue"],
      ratios: ["averageValue"],
    });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeMatch.cohortName,
      source: sourceMatch?.cdmSourceName ?? null,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
      schema,
      note: joinNotes(
        limitNote(
          limited,
          "most prevalent covariates first, with all phases of a covariate kept together",
          RISK_WINDOW_EMPTY_HINT,
        ),
        riskWindowNote({
          source,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
        CASE_SERIES_INTERPRETATION,
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      totalCount: limited.totalCount,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getContinuousCaseSeriesAnswer({
  target,
  outcome,
  source,
  riskWindowStart,
  riskWindowEnd,
  startAnchor,
  endAnchor,
  unfilteredConfirmed,
  limit = COVARIATE_ROW_LIMIT,
  release,
}: {
  target: string;
  outcome: string;
  source?: string | undefined;
  riskWindowStart?: number | undefined;
  riskWindowEnd?: number | undefined;
  startAnchor?: string | undefined;
  endAnchor?: string | undefined;
  unfilteredConfirmed?: boolean | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "caseSeries";
    const outcomeMatch = await requireCohort(schema, outcome, "outcome");
    ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    const databaseIds = sourceMatch ? [sourceMatch.databaseId] : null;
    const narrowed =
      !!sourceMatch ||
      riskWindowStart !== undefined ||
      riskWindowEnd !== undefined ||
      !!startAnchor ||
      !!endAnchor;
    requireNarrowedOrConfirmed(
      narrowed,
      unfilteredConfirmed,
      "Call qa_riskFactorFilters to see the real risk-window/anchor/data-source options for this target/outcome, then ask the user which they want and re-call with those values",
    );
    if (
      startAnchor &&
      endAnchor &&
      riskWindowStart !== undefined &&
      riskWindowEnd !== undefined
    ) {
      ctx.tar = formatTarLabel(
        startAnchor,
        riskWindowStart,
        endAnchor,
        riskWindowEnd,
      );
    }

    const rawResult = await getContinuousCaseSeries({
      schema,
      targetId: targetMatch.cohortDefinitionId,
      outcomeId: outcomeMatch.cohortDefinitionId,
      databaseIds,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
    });
    // getContinuousCaseSeries is typed Record<string, unknown>[] (no
    // dedicated result interface exists yet, unlike every other adapter
    // function) - the fields are grounded in adapters/{v1,v2}/caseSeries.ts.
    const result = rawResult as unknown as {
      databaseId: string;
      covariateId: number;
      minPriorObservation: number;
      outcomeWashoutDays: number;
      riskWindowStart: number;
      riskWindowEnd: number;
      startAnchor: string;
      endAnchor: string;
      [key: string]: unknown;
    }[];
    const limited = limitRows(result, limit, {
      groupKey: caseSeriesGroupKey,
    });
    // Best-effort - the backend doesn't filter by washout (it's fixed per
    // outcome/TAR, not user-selectable), so take it from whatever the query
    // actually returned rather than asking the caller to supply it.
    if (result?.[0]) ctx.washout = result[0].outcomeWashoutDays;

    const masked = maskSuppressed(limited.rows, { counts: ["countValue"] });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeMatch.cohortName,
      source: sourceMatch?.cdmSourceName ?? null,
      riskWindowStart: riskWindowStart ?? null,
      riskWindowEnd: riskWindowEnd ?? null,
      startAnchor: startAnchor ?? null,
      endAnchor: endAnchor ?? null,
      schema,
      note: joinNotes(
        limitNote(
          limited,
          "in no particular order, with all phases of a covariate kept together",
          RISK_WINDOW_EMPTY_HINT,
        ),
        riskWindowNote({
          source,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
        CASE_SERIES_INTERPRETATION,
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      totalCount: limited.totalCount,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getDechallengeRechallengeAnswer({
  target,
  outcome,
  source,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  source?: string | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "dechalRechal";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    }
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;

    const result = await getDechallengeRechallenge({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
      databaseIds: sourceMatch ? [sourceMatch.databaseId] : null,
    });

    const masked = maskSuppressed(result, {
      counts: [
        "numExposureEras",
        "numPersonsExposed",
        "numCases",
        "dechallengeAttempt",
        "dechallengeFail",
        "dechallengeSuccess",
        "rechallengeAttempt",
        "rechallengeFail",
        "rechallengeSuccess",
      ],
      ratios: [
        "pctDechallengeAttempt",
        "pctDechallengeFail",
        "pctDechallengeSuccess",
        "pctRechallengeAttempt",
        "pctRechallengeFail",
        "pctRechallengeSuccess",
      ],
    });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      source: sourceMatch?.cdmSourceName ?? null,
      schema,
      note: joinNotes(
        ...(result.length === 0 ? [emptyNote(OUTCOME_EMPTY_HINT)] : []),
        sourceMatch
          ? "Results are narrowed to the requested data source."
          : "Returns one row per stop-interval/evaluation-window/data-source combination this release computes for the target/outcome - if the user only cares about one data source, pass source to narrow it.",
        DECHALLENGE_RECHALLENGE_INTERPRETATION,
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

function toFailCases(rows: DeChallengeFailRow[]) {
  const sorted = [...rows].sort(
    (a, b) =>
      (a.dechallengeExposureStartDateOffset ?? 0) -
        (b.dechallengeExposureStartDateOffset ?? 0) ||
      (a.dechallengeOutcomeStartDateOffset ?? 0) -
        (b.dechallengeOutcomeStartDateOffset ?? 0) ||
      (a.rechallengeExposureStartDateOffset ?? 0) -
        (b.rechallengeExposureStartDateOffset ?? 0),
  );
  const personNumbers = new Map<number, number>();
  return sorted.map((r) => {
    const person = personNumbers.get(r.personKey) ?? personNumbers.size + 1;
    personNumbers.set(r.personKey, person);
    return {
      person,
      dechallengeExposureNumber: r.dechallengeExposureNumber,
      dechallengeExposureStartDateOffset: r.dechallengeExposureStartDateOffset,
      dechallengeExposureEndDateOffset: r.dechallengeExposureEndDateOffset,
      dechallengeOutcomeNumber: r.dechallengeOutcomeNumber,
      dechallengeOutcomeStartDateOffset: r.dechallengeOutcomeStartDateOffset,
      rechallengeExposureNumber: r.rechallengeExposureNumber,
      rechallengeExposureStartDateOffset: r.rechallengeExposureStartDateOffset,
      rechallengeExposureEndDateOffset: r.rechallengeExposureEndDateOffset,
      rechallengeOutcomeNumber: r.rechallengeOutcomeNumber,
      rechallengeOutcomeStartDateOffset: r.rechallengeOutcomeStartDateOffset,
    };
  });
}

export async function getDechallengeRechallengeFailsAnswer({
  target,
  outcome,
  source,
  release,
  stopInterval,
  evaluationWindow,
  limit = FAIL_CASE_ROW_LIMIT,
}: {
  target: string;
  outcome: string;
  source: string;
  release?: string | undefined;
  stopInterval?: number | undefined;
  evaluationWindow?: number | undefined;
  limit?: number | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "dechalRechal";
    const outcomeMatch = await requireCohort(schema, outcome, "outcome");
    ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    const sourceMatch = await requireDataSource(schema, source);
    ctx.databaseId = sourceMatch.databaseId;

    let resolvedStopInterval = stopInterval;
    let resolvedEvaluationWindow = evaluationWindow;

    if (
      resolvedStopInterval === undefined ||
      resolvedEvaluationWindow === undefined
    ) {
      const summary = await getDechallengeRechallenge({
        schema,
        targetIds: [targetMatch.cohortDefinitionId],
        outcomeIds: [outcomeMatch.cohortDefinitionId],
      });
      const candidates = summary.filter((row) => {
        if (row.databaseId !== sourceMatch.databaseId) return false;
        if (
          resolvedStopInterval !== undefined &&
          row.dechallengeStopInterval !== resolvedStopInterval
        )
          return false;
        if (
          resolvedEvaluationWindow !== undefined &&
          row.dechallengeEvaluationWindow !== resolvedEvaluationWindow
        )
          return false;
        return true;
      });
      const [best] = [...candidates].sort((a, b) => b.numCases - a.numCases);
      if (!best) {
        throw new Error(
          `No dechallenge/rechallenge summary data found for "${targetMatch.cohortName}" / "${outcomeMatch.cohortName}" at "${sourceMatch.cdmSourceName}"${resolvedStopInterval !== undefined || resolvedEvaluationWindow !== undefined ? " matching the given stopInterval/evaluationWindow" : ""} - cannot determine a stop interval/evaluation window to drill into. Call qa_dechallengeRechallenge first to confirm data exists.`,
        );
      }
      resolvedStopInterval = best.dechallengeStopInterval;
      resolvedEvaluationWindow = best.dechallengeEvaluationWindow;
    }

    const rows = await getDechallengeRechallengeFails({
      schema,
      targetId: targetMatch.cohortDefinitionId,
      outcomeId: outcomeMatch.cohortDefinitionId,
      databaseId: sourceMatch.databaseId,
      dechallengeStopInterval: resolvedStopInterval,
      dechallengeEvaluationWindow: resolvedEvaluationWindow,
    });
    const cases = toFailCases(rows);
    const limited = limitRows(cases, limit, {
      groupKey: (r) => String(r.person),
    });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeMatch.cohortName,
      source: sourceMatch.cdmSourceName,
      schema,
      dechallengeStopInterval: resolvedStopInterval,
      dechallengeEvaluationWindow: resolvedEvaluationWindow,
      note: joinNotes(
        limitNote(
          limited,
          "with all rows of a person kept together",
          "Call qa_dechallengeRechallenge to see which combinations have failures.",
        ),
        'De-identified timelines behind the ARES "Failed Dechallenge Cases" chart, for one stop interval/evaluation window. "person" is just a line number in that chart, not an identifier. Offsets are days from the person\'s first exposure; the *Number fields say which exposure or outcome occurrence it was. Summarize the pattern across people; do not speculate about who anyone is.',
        DECHALLENGE_RECHALLENGE_INTERPRETATION,
        DATABASE_SCOPE_NOTE,
      ),
      result: limited.rows,
      totalCount: limited.totalCount,
      personCount: new Set(cases.map((r) => r.person)).size,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

/**
 * Cheap discovery query for which data sources actually have time-to-event
 * data for a target/outcome - NOT the same set of databases as
 * qa_riskFactorFilters, which is scoped to risk-factor case_settings data;
 * a database can have one analysis type without the other, so this queries
 * the time_to_event table directly rather than reusing that tool's data.
 */
export async function getTimeToEventSourcesAnswer({
  target,
  outcome,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "timeToEvent";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    }

    const rows = await getTimeToEventSources({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
    });

    const masked = maskSuppressed(rows, { ratios: ["totalEvents"] });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      schema,
      note: joinNotes(
        "Each option is a data source with time-to-event data for this target/outcome, with its total event count as a rough sense of data volume - present these to the user and let them pick a source before calling qa_timeToEvent, rather than guessing a name or defaulting to every source.",
        ...(masked.note ? [masked.note] : []),
      ),
      options: rows.map((r, index) => ({
        source: r.databaseName,
        totalEvents: masked.rows[index]?.["totalEvents"],
      })),
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getTimeToEventAnswer({
  target,
  outcome,
  source,
  unfilteredConfirmed,
  limit = HISTOGRAM_ROW_LIMIT,
  release,
}: {
  target: string;
  outcome?: string | undefined;
  source?: string | undefined;
  unfilteredConfirmed?: boolean | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "timeToEvent";

    let outcomeIds: number[] | null = null;
    let outcomeName: string | null = null;
    if (outcome) {
      const outcomeMatch = await requireCohort(schema, outcome, "outcome");
      outcomeIds = [outcomeMatch.cohortDefinitionId];
      outcomeName = outcomeMatch.cohortName;
      ctx.outcomeId = outcomeMatch.cohortDefinitionId;
    }
    const sourceMatch = source ? await requireDataSource(schema, source) : null;
    if (sourceMatch) ctx.databaseId = sourceMatch.databaseId;
    requireNarrowedOrConfirmed(
      !!sourceMatch,
      unfilteredConfirmed,
      "Call qa_timeToEventSources to see which data sources have time-to-event data for this target/outcome, then ask the user which they want and re-call with source set",
    );

    const result = await getTimeToEvent({
      schema,
      targetIds: [targetMatch.cohortDefinitionId],
      outcomeIds,
      databaseIds: sourceMatch ? [sourceMatch.databaseId] : null,
    });

    const limited = limitRows(result, limit, {
      groupKey: (r) =>
        [
          r.databaseId,
          r.outcomeId,
          r.outcomeType,
          r.targetOutcomeType,
          r.timeScale,
        ].join("|"),
    });

    const masked = maskSuppressed(limited.rows, { counts: ["numEvents"] });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeName,
      source: sourceMatch?.cdmSourceName ?? null,
      schema,
      note: joinNotes(
        limitNote(limited, "whole histograms only", OUTCOME_EMPTY_HINT),
        sourceMatch
          ? "Results are narrowed to the requested data source."
          : "Covers every data source that has data for this target/outcome, one row per time bucket - if the user only cares about one data source, pass source to narrow it. Call qa_timeToEventSources to see which data sources exist for this target/outcome.",
        TIME_TO_EVENT_INTERPRETATION,
        ...(masked.note ? [masked.note] : []),
        DATABASE_SCOPE_NOTE,
      ),
      result: masked.rows,
      totalCount: limited.totalCount,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

async function listCohortSources(
  schema: string,
  cohortId: number,
): Promise<string> {
  const rows = await getTargetTable({ schema });
  const row = rows.find((r) => r["cohortId"] === cohortId);
  return String(row?.["databaseString"] || "none");
}

const CONTINUOUS_VIEW = 2;

async function buildComparison({
  schema,
  cohortIds,
  databaseIds,
  covariateType,
  minThreshold,
  minPriorObservation,
  limit,
  getGroupName,
  expectedGroups,
}: {
  schema: string;
  cohortIds: number[];
  databaseIds: string[];
  covariateType: CovariateType;
  minThreshold: number;
  minPriorObservation: number | undefined;
  limit: number;
  getGroupName: (ref: CovariateRef) => string;
  expectedGroups: { cohortId: number; databaseId: string; label: string }[];
}) {
  const getData =
    covariateType === "binary"
      ? getCharacterizationCohortBinary
      : getCharacterizationCohortContinuous;
  const { covariates, covRef } = await getData({
    schema,
    targetIds: cohortIds,
    databaseIds,
    minThreshold,
    minPriorObservation: minPriorObservation ?? null,
  });

  const missing = expectedGroups.filter(
    (g) =>
      !covRef.some(
        (ref) => ref.cohortId === g.cohortId && ref.databaseId === g.databaseId,
      ),
  );
  if (missing.length > 0) {
    throw new Error(
      `No comparison data for ${missing.map((g) => g.label).join(", ")}${minPriorObservation === undefined ? "" : ` with minPriorObservation ${minPriorObservation}`}. Tell the user, and let them choose another data source, cohort or setting.`,
    );
  }
  if (covRef.length > expectedGroups.length) {
    const settings = [...new Set(covRef.map((r) => r.minPriorObservation))]
      .sort((a, b) => a - b)
      .join(", ");
    throw new Error(
      `This release has several prior-observation settings: ${settings} days. They describe different groups of people, so ask the user which one they want and re-call with minPriorObservation.`,
    );
  }

  const position = (ref: CovariateRef) =>
    expectedGroups.findIndex(
      (g) => g.cohortId === ref.cohortId && g.databaseId === ref.databaseId,
    );
  const orderedRef = [...covRef].sort((a, b) => position(a) - position(b));
  const rows = toComparisonRows(covariates, orderedRef, {
    covariateType,
    minThreshold,
    getGroupName,
  });
  const limited = limitRows(rows, limit, { rank: rankComparisonRow });

  return {
    groups: orderedRef.map((ref) => ({
      group: getGroupName(ref),
      source: ref.databaseName,
      cohort: ref.cohortName,
      minPriorObservation: ref.minPriorObservation,
      persons: ref.n ?? null,
    })),
    result: limited.rows,
    totalCount: limited.totalCount,
    note: joinNotes(
      limitNote(
        limited,
        "largest difference between the groups first",
        "Try the other covariateType, or a lower minThreshold if this tool has one.",
      ),
      comparisonInterpretation(covariateType, orderedRef.map(getGroupName)),
    ),
  };
}

function comparisonInterpretation(
  covariateType: CovariateType,
  groupNames: string[],
): string {
  const figures =
    covariateType === "binary"
      ? '"proportion" is a fraction (0.25 = 25% of that group) and "count" the number of people. A value such as "< 5" or "< 0.01" is below the display threshold or withheld for privacy, and "suppressed" is withheld: report these as they are, never as zero, and treat SMD in the same row as approximate.'
      : "Figures describe the people in each group who have a recorded value; null means that group has no data for the covariate, not zero.";
  const smd =
    groupNames.length === 2
      ? `SMD (standardized mean difference) is "${groupNames[0]}" minus "${groupNames[1]}": positive means higher in "${groupNames[0]}". By common convention |SMD| of about 0.1 or more is a meaningful imbalance; null means it could not be calculated.`
      : "SMD is null because it is only defined for exactly two groups.";
  return `Describes people at cohort entry, before any outcome. ${figures} ${smd} Differences are unadjusted and can come from how data is recorded; they do not show which group fares better or that one thing causes another.`;
}

export async function getDatabaseComparisonAnswer({
  target,
  sources = [],
  covariateType = "binary",
  minThreshold = DEFAULT_MIN_THRESHOLD,
  minPriorObservation,
  limit = COVARIATE_ROW_LIMIT,
  release,
}: {
  target: string;
  sources?: string[] | undefined;
  covariateType?: CovariateType | undefined;
  minThreshold?: number | undefined;
  minPriorObservation?: number | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    const cohortId = targetMatch.cohortDefinitionId;
    ctx.targetId = cohortId;
    ctx.tab = "databaseComparator";

    const matches = await Promise.all(
      sources.map((source) => requireDataSource(schema, source)),
    );
    const databases = [
      ...new Map(matches.map((m) => [m.databaseId, m])).values(),
    ];
    if (databases.length < 2) {
      throw new Error(
        `A database comparison needs at least two different data sources. Available for ${targetMatch.cohortName}: ${await listCohortSources(schema, cohortId)}. Ask the user which ones to compare.`,
      );
    }
    const databaseIds = databases.map((d) => d.databaseId);
    ctx.databaseIds = databaseIds;
    if (minThreshold !== DEFAULT_MIN_THRESHOLD) ctx.dbThresh = minThreshold;
    if (covariateType === "continuous") ctx.dbView = CONTINUOUS_VIEW;

    const comparison = await buildComparison({
      schema,
      cohortIds: [cohortId],
      databaseIds,
      covariateType,
      minThreshold,
      minPriorObservation,
      limit,
      getGroupName: (ref) => ref.databaseName,
      expectedGroups: databases.map((d) => ({
        cohortId,
        databaseId: d.databaseId,
        label: d.cdmSourceName,
      })),
    });

    return {
      target: targetMatch.cohortName,
      schema,
      covariateType,
      minThreshold,
      ...comparison,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getCohortComparisonAnswer({
  target,
  comparator,
  source,
  covariateType = "binary",
  minPriorObservation,
  limit = COVARIATE_ROW_LIMIT,
  release,
}: {
  target: string;
  comparator: string;
  source?: string | undefined;
  covariateType?: CovariateType | undefined;
  minPriorObservation?: number | undefined;
  limit?: number | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    ctx.tab = "cohortComparator";
    const comparatorMatch = await requireCohort(
      schema,
      comparator,
      "comparator",
    );
    const cohorts = [targetMatch, comparatorMatch];
    if (targetMatch.cohortDefinitionId === comparatorMatch.cohortDefinitionId) {
      throw new Error(
        `Target and comparator are both "${targetMatch.cohortName}". Ask the user for a different second cohort.`,
      );
    }
    ctx.comparatorId = comparatorMatch.cohortDefinitionId;
    if (!source) {
      throw new Error(
        `A cohort comparison needs one data source. Available for ${targetMatch.cohortName}: ${await listCohortSources(schema, targetMatch.cohortDefinitionId)}. Ask the user which one to use.`,
      );
    }
    const sourceMatch = await requireDataSource(schema, source);
    ctx.databaseId = sourceMatch.databaseId;
    if (covariateType === "continuous") ctx.ccView = CONTINUOUS_VIEW;

    const comparison = await buildComparison({
      schema,
      cohortIds: cohorts.map((c) => c.cohortDefinitionId),
      databaseIds: [sourceMatch.databaseId],
      covariateType,
      minThreshold: 0,
      minPriorObservation,
      limit,
      getGroupName: (ref) => ref.cohortName,
      expectedGroups: cohorts.map((c) => ({
        cohortId: c.cohortDefinitionId,
        databaseId: sourceMatch.databaseId,
        label: `${c.cohortName} in ${sourceMatch.cdmSourceName}`,
      })),
    });

    return {
      target: targetMatch.cohortName,
      comparator: comparatorMatch.cohortName,
      source: sourceMatch.cdmSourceName,
      schema,
      covariateType,
      ...comparison,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function getOutcomeDataAvailabilityAnswer({
  target,
  outcome,
  release,
}: {
  target: string;
  outcome: string;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    const outcomeMatch = await requireCohort(schema, outcome, "outcome");

    const result = await getOutcomeDataAvailability({
      schema,
      targetId: targetMatch.cohortDefinitionId,
      outcomeIds: [outcomeMatch.cohortDefinitionId],
    });

    return {
      target: targetMatch.cohortName,
      outcome: outcomeMatch.cohortName,
      schema,
      note: DATABASE_SCOPE_NOTE,
      result,
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

interface CohortListItem {
  cohortId: unknown;
  cohortName: unknown;
  parentName: unknown;
  numDatabases: unknown;
  hasRiskFactorData: boolean;
  hasDechalData: boolean;
  hasTimeToEventData: boolean;
  hasIncidenceData: boolean;
  hasCaseSeriesData: boolean;
}

function mapCohortListItem(row: Record<string, unknown>): CohortListItem {
  return {
    cohortId: row["cohortId"],
    cohortName: row["cohortName"],
    parentName: row["parentName"] ?? null,
    numDatabases: row["numDatabase"] ?? 0,
    hasRiskFactorData: row["riskFactors"] === 1,
    hasDechalData: row["dechalRechal"] === 1,
    hasTimeToEventData: row["timeToEvent"] === 1,
    hasIncidenceData: row["cohortIncidence"] === 1,
    hasCaseSeriesData: row["caseSeries"] === 1,
  };
}

export async function listCharacterizationCohortsAnswer({
  search,
  release,
}: {
  search?: string | undefined;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const rows = await getTargetTable({ schema });
    const needle = search?.trim().toLowerCase();
    const filtered = needle
      ? rows.filter((r) =>
          String(r["cohortName"] ?? "")
            .toLowerCase()
            .includes(needle),
        )
      : rows;

    return {
      schema,
      cohorts: filtered.map((row) => ({
        ...mapCohortListItem(row),
        hasDatabaseComparisonData: row["databaseComparator"] === 1,
        hasCohortComparisonData: row["cohortComparator"] === 1,
      })),
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

export async function listCharacterizationOutcomesAnswer({
  target,
  release,
}: {
  target: string;
  release?: string | undefined;
}) {
  const ctx: BuildReportUrlParams = {};
  try {
    const schema = await resolveSchemaForQuestion(release);
    ctx.schema = schema;
    const targetMatch = await requireCohort(schema, target, "target");
    ctx.targetId = targetMatch.cohortDefinitionId;
    const rows = await getOutcomeTable({
      schema,
      targetId: targetMatch.cohortDefinitionId,
    });

    const availability = rows.length
      ? await getOutcomeDataAvailability({
          schema,
          targetId: targetMatch.cohortDefinitionId,
          outcomeIds: rows.map((row) => Number(row["cohortId"])),
        })
      : [];
    const incidenceByOutcome = new Map(
      availability.map((a) => [Number(a.outcomeId), a.hasIncidenceData]),
    );

    return {
      schema,
      target: targetMatch.cohortName,
      outcomes: rows.map((row) => ({
        ...mapCohortListItem(row),
        hasIncidenceData:
          incidenceByOutcome.get(Number(row["cohortId"])) ?? false,
      })),
      sourceUrl: buildReportUrl("characterizationHome", ctx),
    };
  } catch (error) {
    throw toQaToolError(error, ctx);
  }
}

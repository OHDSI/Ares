import { z } from "zod";

// Mirrors backend/src/types/characterization.ts - one Zod shape per TS
// interface there, used as MCP tool outputSchema so clients get
// structuredContent instead of having to re-parse a JSON text blob.
//
// Several fields typed as non-nullable in characterization.ts are not
// actually guaranteed non-null at runtime - the v2 adapter (adapters/v2/*)
// selects some aggregate columns via LEFT JOIN / CASE WHEN with no ELSE, and
// the incidence adapter explicitly replaces any null/undefined field with the
// string "Any" (adapters/base/incidence.ts). Fields known to hit those paths
// are marked nullable/widened here rather than trusting the TS interface.

const orAny = <T extends z.ZodTypeAny>(schema: T) =>
  z.union([schema, z.literal("Any")]);

const parsedCovariateName = z.object({
  domain: z.string().nullable(),
  concept: z.string().nullable(),
  timeWindow: z.enum(["temporal", "any_time_prior", "window"]),
  windowDays: z.string().nullable(),
  subType: z.string().nullable(),
  detail: z.string().nullable(),
});

const binaryRiskFactorResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetCohortId: z.number(),
  outcomeName: z.string(),
  outcomeCohortId: z.number(),
  minPriorObservation: z.number(),
  outcomeWashoutDays: z.number(),
  riskWindowStart: z.number(),
  riskWindowEnd: z.number(),
  startAnchor: z.string(),
  endAnchor: z.string(),
  covariateName: z.string(),
  covariateNameParsed: parsedCovariateName,
  covariateId: z.number(),
  // adapters/v2/riskFactors.ts derives these via a windowed
  // MAX(CASE WHEN ... END) with no ELSE - null when the condition is false.
  casePersonCount: z.number().nullable(),
  nonCasePersonCount: z.number().nullable(),
  caseCount: z.number(),
  caseAverage: z.number(),
  nonCaseCount: z.number(),
  nonCaseAverage: z.number(),
  // adapters/v2/riskFactors.ts normalizes the raw standardized_mean_difference
  // column (which can be NaN, not just null/undefined - 0/0 in the pooled-SD
  // calculation) to 0, matching v1's own divide-by-zero guard. Always a real number.
  SMD: z.number(),
  absSMD: z.number(),
});

const continuousRiskFactorResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetCohortId: z.number(),
  minPriorObservation: z.number(),
  covariateName: z.string(),
  covariateNameParsed: parsedCovariateName,
  covariateId: z.number(),
  outcomeCohortId: z.number(),
  outcomeName: z.string(),
  outcomeWashoutDays: z.number(),
  riskWindowStart: z.number(),
  riskWindowEnd: z.number(),
  startAnchor: z.string(),
  endAnchor: z.string(),
  targetCountValue: z.number(),
  targetMinValue: z.number(),
  targetMaxValue: z.number(),
  targetAverageValue: z.number(),
  targetStandardDeviation: z.number(),
  targetMedianValue: z.number(),
  targetP10Value: z.number(),
  targetP25Value: z.number(),
  targetP75Value: z.number(),
  targetP90Value: z.number(),
  caseCountValue: z.number(),
  caseMinValue: z.number(),
  caseMaxValue: z.number(),
  caseAverageValue: z.number(),
  caseStandardDeviation: z.number(),
  caseMedianValue: z.number(),
  caseP10Value: z.number(),
  caseP25Value: z.number(),
  caseP75Value: z.number(),
  caseP90Value: z.number(),
  // adapters/v2/riskFactors.ts normalizes the raw standardized_mean_difference
  // column (which can be NaN, not just null/undefined - 0/0 in the pooled-SD
  // calculation) to 0, matching v1's own divide-by-zero guard. Always a real number.
  SMD: z.number(),
  absSMD: z.number(),
});

const binaryCaseSeriesResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetCohortId: z.number(),
  outcomeName: z.string(),
  outcomeCohortId: z.number(),
  type: z.enum(["Before", "During", "After"]),
  covariateName: z.string(),
  covariateNameParsed: parsedCovariateName,
  covariateId: z.number(),
  minPriorObservation: z.number(),
  outcomeWashoutDays: z.number(),
  casePostOutcomeDuration: z.number(),
  casePreTargetDuration: z.number(),
  riskWindowStart: z.number(),
  startAnchor: z.string(),
  riskWindowEnd: z.number(),
  endAnchor: z.string(),
  sumValue: z.number(),
  averageValue: z.number(),
});

// getContinuousCaseSeries is typed `Record<string, unknown>[]` in
// characterization.ts (no dedicated TS interface exists, unlike every other
// adapter function) - passthrough so any extra column survives. Known fields
// grounded in adapters/{v1,v2}/caseSeries.ts. "countValue" is null for the
// "During" phase specifically (adapters/v2/caseSeries.ts hardcodes it null
// there - there is no "during count", only min/max/average/etc).
const continuousCaseSeriesResult = z
  .object({
    databaseName: z.string(),
    databaseId: z.string(),
    targetName: z.string(),
    targetCohortId: z.number(),
    outcomeName: z.string(),
    outcomeCohortId: z.number(),
    type: z.enum(["Before", "During", "After"]),
    covariateName: z.string(),
    covariateNameParsed: parsedCovariateName,
    covariateId: z.number(),
    minPriorObservation: z.number(),
    outcomeWashoutDays: z.number(),
    casePostOutcomeDuration: z.number(),
    casePreTargetDuration: z.number(),
    riskWindowStart: z.number(),
    startAnchor: z.string(),
    riskWindowEnd: z.number(),
    endAnchor: z.string(),
    countValue: z.number().nullable(),
    minValue: z.number(),
    maxValue: z.number(),
    averageValue: z.number(),
    standardDeviation: z.number(),
    medianValue: z.number(),
    p10Value: z.number(),
    p25Value: z.number(),
    p75Value: z.number(),
    p90Value: z.number(),
  })
  .passthrough();

const caseCountResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetId: z.number(),
  outcomeName: z.string(),
  outcomeId: z.number(),
  // adapters/v2/riskFactors.ts derives these via
  // MAX(CASE WHEN ... END) with no ELSE - null when the condition is false.
  rowCount: z.number().nullable(),
  personCount: z.number().nullable(),
  minPriorObservation: z.number(),
  outcomeWashoutDays: z.number(),
  riskWindowStart: z.number(),
  riskWindowEnd: z.number(),
  startAnchor: z.string(),
  endAnchor: z.string(),
});

const caseTargetCountResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetId: z.number(),
  outcomeName: z.string(),
  outcomeId: z.number(),
  rowCount: z.number(),
  personCount: z.number(),
  withoutExcludedPersonCount: z.number(),
  minPriorObservation: z.number(),
  outcomeWashoutDays: z.number(),
});

// adapters/base/incidence.ts joins age_group_def via LEFT JOIN, and after
// fetching rows it walks every column and replaces any null/undefined value
// with the literal string "Any" (see the Object.keys loop there) - so any
// field below other than the six INNER-JOIN identity columns and the two
// proportion/rate fields it computes with its own `?? 0` fallback can arrive
// as the string "Any" instead of its nominal type.
const incidenceRateResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetId: z.number(),
  outcomeName: z.string(),
  outcomeId: z.number(),
  cleanWindow: orAny(z.number()),
  subgroupName: orAny(z.string()),
  ageGroupName: orAny(z.string()),
  genderName: orAny(z.string()),
  startYear: orAny(z.number()),
  tarStartWith: orAny(z.string()),
  tarStartOffset: orAny(z.number()),
  tarEndWith: orAny(z.string()),
  tarEndOffset: orAny(z.number()),
  personsAtRiskPe: orAny(z.number()),
  personsAtRisk: orAny(z.number()),
  personDaysPe: orAny(z.number()),
  personDays: orAny(z.number()),
  personOutcomesPe: orAny(z.number()),
  personOutcomes: orAny(z.number()),
  outcomesPe: orAny(z.number()),
  outcomes: orAny(z.number()),
  incidenceProportionP100p: z.number(),
  incidenceRateP100py: z.number(),
});

const timeToEventResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetId: z.number(),
  outcomeName: z.string(),
  outcomeId: z.number(),
  outcomeType: z.string(),
  targetOutcomeType: z.string(),
  timeToEvent: z.number(),
  numEvents: z.number(),
  timeScale: z.string(),
});

const deChallengeRechallengeResult = z.object({
  databaseName: z.string(),
  databaseId: z.string(),
  targetName: z.string(),
  targetId: z.number(),
  outcomeName: z.string(),
  outcomeId: z.number(),
  dechallengeStopInterval: z.number(),
  dechallengeEvaluationWindow: z.number(),
  numExposureEras: z.number(),
  numPersonsExposed: z.number(),
  numCases: z.number(),
  dechallengeAttempt: z.number(),
  dechallengeFail: z.number(),
  dechallengeSuccess: z.number(),
  rechallengeAttempt: z.number(),
  rechallengeFail: z.number(),
  rechallengeSuccess: z.number(),
  pctDechallengeAttempt: z.number(),
  pctDechallengeFail: z.number(),
  pctDechallengeSuccess: z.number(),
  pctRechallengeAttempt: z.number(),
  pctRechallengeFail: z.number(),
  pctRechallengeSuccess: z.number(),
});

// Has a `[key: string]: unknown` index signature in characterization.ts -
// passthrough so extra columns survive instead of being stripped.
const deChallengeFailRow = z
  .object({
    databaseId: z.string(),
    databaseName: z.string(),
    targetId: z.number(),
    outcomeId: z.number(),
    subjectId: z.number(),
    dechallengeStopInterval: z.number(),
    dechallengeEvaluationWindow: z.number(),
  })
  .passthrough();

// Has a `[key: string]: unknown` index signature in characterization.ts -
// passthrough so extra columns survive instead of being stripped.
const outcomeAvailabilityResult = z
  .object({
    targetId: z.number(),
    outcomeId: z.number(),
  })
  .passthrough();

const cohortListItem = z.object({
  cohortId: z.unknown(),
  cohortName: z.unknown(),
  parentName: z.unknown(),
  numDatabases: z.unknown(),
  hasRiskFactorData: z.boolean(),
  hasDechalData: z.boolean(),
  hasTimeToEventData: z.boolean(),
  hasIncidenceData: z.boolean(),
  hasCaseSeriesData: z.boolean(),
});

// Stored scope JSON is user-authored and not validated on write, so
// annotations.ts (normalizeAiAnnotationScope) coerces missing/malformed
// source/concept/release into empty arrays before this schema ever sees it -
// keep these required (not optional) so the MCP output schema stays in sync
// with what's actually always present on the wire.
const annotationScope = z.object({
  source: z.array(z.string()).default([]),
  concept: z.array(z.string()).default([]),
  release: z.array(z.string()).default([]),
});

export const qaOutputSchemas = {
  navigate: {
    report: z.string(),
    url: z.string(),
    alternates: z.array(z.string()),
  },
  qa_riskFactorFilters: {
    target: z.string(),
    outcome: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    options: z.array(
      z.object({
        source: z.string(),
        tar: z.string(),
        washout: z.number(),
        riskWindowStart: z.number(),
        riskWindowEnd: z.number(),
        startAnchor: z.string(),
        endAnchor: z.string(),
        personCount: z.number().nullable(),
      }),
    ),
    sourceUrl: z.string(),
  },
  qa_binaryRiskFactors: {
    target: z.string(),
    outcome: z.string(),
    source: z.string().nullable(),
    riskWindowStart: z.number().nullable(),
    riskWindowEnd: z.number().nullable(),
    startAnchor: z.string().nullable(),
    endAnchor: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(binaryRiskFactorResult).nullable(),
    sourceUrl: z.string(),
  },
  qa_continuousRiskFactors: {
    target: z.string(),
    outcome: z.string(),
    source: z.string().nullable(),
    riskWindowStart: z.number().nullable(),
    riskWindowEnd: z.number().nullable(),
    startAnchor: z.string().nullable(),
    endAnchor: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(continuousRiskFactorResult).nullable(),
    sourceUrl: z.string(),
  },
  qa_incidenceRates: {
    target: z.string(),
    outcome: z.string().nullable(),
    source: z.string().nullable(),
    subgroup: z.string().nullable(),
    ageGroup: z.string().nullable(),
    gender: z.string().nullable(),
    startYear: z.number().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(incidenceRateResult),
    sourceUrl: z.string(),
  },
  qa_caseCounts: {
    target: z.string(),
    outcome: z.string().nullable(),
    source: z.string().nullable(),
    riskWindowStart: z.number().nullable(),
    riskWindowEnd: z.number().nullable(),
    startAnchor: z.string().nullable(),
    endAnchor: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(caseCountResult),
    sourceUrl: z.string(),
  },
  qa_caseTargetCounts: {
    target: z.string(),
    outcome: z.string().nullable(),
    source: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(caseTargetCountResult),
    sourceUrl: z.string(),
  },
  qa_binaryCaseSeries: {
    target: z.string(),
    outcome: z.string(),
    source: z.string().nullable(),
    riskWindowStart: z.number().nullable(),
    riskWindowEnd: z.number().nullable(),
    startAnchor: z.string().nullable(),
    endAnchor: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(binaryCaseSeriesResult),
    sourceUrl: z.string(),
  },
  qa_continuousCaseSeries: {
    target: z.string(),
    outcome: z.string(),
    source: z.string().nullable(),
    riskWindowStart: z.number().nullable(),
    riskWindowEnd: z.number().nullable(),
    startAnchor: z.string().nullable(),
    endAnchor: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(continuousCaseSeriesResult),
    sourceUrl: z.string(),
  },
  qa_dechallengeRechallenge: {
    target: z.string(),
    outcome: z.string().nullable(),
    source: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(deChallengeRechallengeResult),
    sourceUrl: z.string(),
  },
  qa_dechallengeRechallengeFails: {
    target: z.string(),
    outcome: z.string(),
    source: z.string(),
    schema: z.string(),
    dechallengeStopInterval: z.number(),
    dechallengeEvaluationWindow: z.number(),
    note: z.string(),
    result: z.array(deChallengeFailRow),
    sourceUrl: z.string(),
  },
  qa_timeToEventSources: {
    target: z.string(),
    outcome: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    options: z.array(
      z.object({
        source: z.string(),
        totalEvents: z.number(),
      }),
    ),
    sourceUrl: z.string(),
  },
  qa_timeToEvent: {
    target: z.string(),
    outcome: z.string().nullable(),
    source: z.string().nullable(),
    schema: z.string(),
    note: z.string(),
    result: z.array(timeToEventResult),
    sourceUrl: z.string(),
  },
  qa_outcomeDataAvailability: {
    target: z.string(),
    outcome: z.string(),
    schema: z.string(),
    note: z.string(),
    result: z.array(outcomeAvailabilityResult),
    sourceUrl: z.string(),
  },
  list_characterization_cohorts: {
    schema: z.string(),
    cohorts: z.array(
      cohortListItem.extend({
        hasDatabaseComparisonData: z.boolean(),
        hasCohortComparisonData: z.boolean(),
      }),
    ),
    sourceUrl: z.string(),
  },
  list_characterization_outcomes: {
    schema: z.string(),
    target: z.string(),
    outcomes: z.array(cohortListItem),
    sourceUrl: z.string(),
  },
  search_annotations: {
    count: z.number(),
    annotations: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        report: z.string().nullable(),
        domain: z.string().nullable(),
        chart: z.string(),
        createdBy: z.string(),
        createdAt: z.number(),
        scope: annotationScope.nullable(),
        url: z.string().nullable(),
      }),
    ),
  },
};

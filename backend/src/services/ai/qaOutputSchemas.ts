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

const maskable = z.union([z.number(), z.string()]);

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
  casePersonCount: maskable.nullable(),
  nonCasePersonCount: maskable.nullable(),
  caseCount: maskable.nullable(),
  caseAverage: maskable.nullable(),
  nonCaseCount: maskable.nullable(),
  nonCaseAverage: maskable.nullable(),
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
  targetCountValue: maskable.nullable(),
  targetMinValue: z.number().nullable(),
  targetMaxValue: z.number().nullable(),
  targetAverageValue: z.number().nullable(),
  targetStandardDeviation: z.number().nullable(),
  targetMedianValue: z.number().nullable(),
  targetP10Value: z.number().nullable(),
  targetP25Value: z.number().nullable(),
  targetP75Value: z.number().nullable(),
  targetP90Value: z.number().nullable(),
  caseCountValue: maskable.nullable(),
  caseMinValue: z.number().nullable(),
  caseMaxValue: z.number().nullable(),
  caseAverageValue: z.number().nullable(),
  caseStandardDeviation: z.number().nullable(),
  caseMedianValue: z.number().nullable(),
  caseP10Value: z.number().nullable(),
  caseP25Value: z.number().nullable(),
  caseP75Value: z.number().nullable(),
  caseP90Value: z.number().nullable(),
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
  sumValue: maskable.nullable(),
  averageValue: maskable.nullable(),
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
    countValue: maskable.nullable(),
    minValue: z.number().nullable(),
    maxValue: z.number().nullable(),
    averageValue: z.number().nullable(),
    standardDeviation: z.number().nullable(),
    medianValue: z.number().nullable(),
    p10Value: z.number().nullable(),
    p25Value: z.number().nullable(),
    p75Value: z.number().nullable(),
    p90Value: z.number().nullable(),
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
  rowCount: maskable.nullable(),
  personCount: maskable.nullable(),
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
  rowCount: maskable,
  personCount: maskable,
  withoutExcludedPersonCount: maskable,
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
  personsAtRiskPe: orAny(maskable),
  personsAtRisk: orAny(maskable),
  personDaysPe: orAny(maskable),
  personDays: orAny(maskable),
  personOutcomesPe: orAny(maskable),
  personOutcomes: orAny(maskable),
  outcomesPe: orAny(maskable),
  outcomes: orAny(maskable),
  incidenceProportionP100p: maskable,
  incidenceRateP100py: maskable,
  tar: z.string(),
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
  numEvents: maskable,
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
  numExposureEras: maskable,
  numPersonsExposed: maskable,
  numCases: maskable,
  dechallengeAttempt: maskable,
  dechallengeFail: maskable,
  dechallengeSuccess: maskable,
  rechallengeAttempt: maskable,
  rechallengeFail: maskable,
  rechallengeSuccess: maskable,
  pctDechallengeAttempt: maskable,
  pctDechallengeFail: maskable,
  pctDechallengeSuccess: maskable,
  pctRechallengeAttempt: maskable,
  pctRechallengeFail: maskable,
  pctRechallengeSuccess: maskable,
});

const deChallengeFailCase = z.object({
  person: z.number(),
  dechallengeExposureNumber: z.number(),
  dechallengeExposureStartDateOffset: z.number().nullable(),
  dechallengeExposureEndDateOffset: z.number().nullable(),
  dechallengeOutcomeNumber: z.number(),
  dechallengeOutcomeStartDateOffset: z.number().nullable(),
  rechallengeExposureNumber: z.number(),
  rechallengeExposureStartDateOffset: z.number().nullable(),
  rechallengeExposureEndDateOffset: z.number().nullable(),
  rechallengeOutcomeNumber: z.number(),
  rechallengeOutcomeStartDateOffset: z.number().nullable(),
});

// Has a `[key: string]: unknown` index signature in characterization.ts -
// passthrough so extra columns survive instead of being stripped.
const outcomeAvailabilityResult = z
  .object({
    outcomeId: z.number(),
    hasDechalData: z.boolean(),
    hasRiskFactorData: z.boolean(),
    hasCaseSeriesData: z.boolean(),
    hasTimeToEventData: z.boolean(),
    hasIncidenceData: z.boolean(),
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

const comparisonGroup = z.object({
  group: z.string(),
  source: z.string(),
  cohort: z.string(),
  minPriorObservation: z.number(),
  persons: z.number().nullable(),
});

const comparisonRow = z.object({
  covariateId: z.number(),
  covariateName: z.string(),
  SMD: z.number().nullable(),
  absSMD: z.number().nullable(),
  values: z.array(
    z.object({ group: z.string() }).catchall(maskable.nullable()),
  ),
});

const comparisonOutput = {
  schema: z.string(),
  covariateType: z.enum(["binary", "continuous"]),
  note: z.string(),
  groups: z.array(comparisonGroup),
  result: z.array(comparisonRow),
  totalCount: z.number(),
  sourceUrl: z.string(),
};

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
        minPriorObservation: z.number(),
        riskWindowStart: z.number(),
        riskWindowEnd: z.number(),
        startAnchor: z.string(),
        endAnchor: z.string(),
        personCount: maskable.nullable(),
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
    result: z.array(binaryRiskFactorResult),
    totalCount: z.number(),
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
    result: z.array(continuousRiskFactorResult),
    totalCount: z.number(),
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
    totalCount: z.number(),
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
    totalCount: z.number(),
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
    totalCount: z.number(),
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
    result: z.array(deChallengeFailCase),
    totalCount: z.number(),
    personCount: z.number(),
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
        totalEvents: maskable,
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
    totalCount: z.number(),
    sourceUrl: z.string(),
  },
  qa_databaseComparison: {
    target: z.string(),
    minThreshold: z.number(),
    ...comparisonOutput,
  },
  qa_cohortComparison: {
    target: z.string(),
    comparator: z.string(),
    source: z.string(),
    ...comparisonOutput,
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
        createdAt: z.string(),
        scope: annotationScope.nullable(),
        url: z.string().nullable(),
      }),
    ),
  },
};

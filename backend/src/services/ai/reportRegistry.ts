export type ReportSource = "classic" | "strategus";
export type ReportLevel = "network" | "source" | "release";

export interface ReportEntry {
  id: string;
  routeName: string;
  source: ReportSource;
  level: ReportLevel;
  description: string;
  keywords: string[];
  query?: Record<string, string>;
}

const DOMAIN_TABLES: { domain: string; label: string; keywords: string[] }[] = [
  {
    domain: "condition_occurrence",
    label: "Condition Occurrence",
    keywords: ["conditions", "condition occurrence", "diagnoses", "diseases"],
  },
  {
    domain: "condition_era",
    label: "Condition Era",
    keywords: ["condition era"],
  },
  {
    domain: "drug_exposure",
    label: "Drug Exposure",
    keywords: ["drugs", "drug exposure", "medications", "prescriptions"],
  },
  { domain: "drug_era", label: "Drug Era", keywords: ["drug era"] },
  {
    domain: "visit_occurrence",
    label: "Visit Occurrence",
    keywords: ["visits", "visit occurrence", "encounters", "hospitalizations"],
  },
  {
    domain: "visit_detail",
    label: "Visit Detail",
    keywords: ["visit detail"],
  },
  {
    domain: "measurement",
    label: "Measurement",
    keywords: ["measurements", "lab results", "lab tests"],
  },
  {
    domain: "observation",
    label: "Observation",
    keywords: ["observations", "observation domain"],
  },
  {
    domain: "procedure_occurrence",
    label: "Procedure Occurrence",
    keywords: ["procedures", "procedure occurrence", "surgeries"],
  },
  {
    domain: "device_exposure",
    label: "Device Exposure",
    keywords: ["devices", "device exposure"],
  },
];

const domainTableEntries: ReportEntry[] = DOMAIN_TABLES.map(
  ({ domain, label, keywords }) => ({
    id: `domainTable:${domain}`,
    routeName: "domainTable",
    source: "classic",
    level: "release",
    description: `${label} table for this release: every concept with its number and percentage of persons, drilling down into a per-concept report.`,
    keywords,
    query: { domain },
  }),
);

export const reportRegistry: ReportEntry[] = [
  // --- network level (frontend routes.ts: children of "/network") ---
  // Descriptions grounded by reading each report's Vue components directly
  // (chart panel headers, table columns, axis labels) - not guessed from route names.
  {
    id: "overview",
    routeName: "overview",
    source: "classic",
    level: "network",
    description:
      "Network landing page: summary tiles for total data sources, total people, total data quality issues, and total releases, plus a sortable/searchable table of every data source with start/end observed dates, latest release, vocabulary version, data quality issue count with trend, release count, person count, and average update frequency.",
    keywords: [
      "overview",
      "network overview",
      "all data sources",
      "how many sources",
      "how many people",
      "total person count",
      "list of data sources",
      "data source table",
    ],
  },
  {
    id: "networkDataQuality",
    routeName: "networkDataQuality",
    source: "classic",
    level: "network",
    description:
      "Network-wide data quality dashboard: a stacked bar chart of DQD issue counts by category (e.g. Conformance, Completeness, Plausibility) broken down per data source, plus a table of issue counts by CDM table.",
    keywords: [
      "network data quality",
      "network quality",
      "dqd issues by category",
      "data quality by cdm table",
      "quality issues across sources",
      "which sources have data quality issues",
    ],
  },
  {
    id: "networkCostReport",
    routeName: "networkCostReport",
    source: "classic",
    level: "network",
    description:
      "Network Cost Index table: one row per data source's latest release showing total cost, total paid, and total charge in local currency, each linking to that source's detailed cost table.",
    keywords: [
      "network cost",
      "cost index",
      "total cost by source",
      "total charge",
      "total paid",
      "which source costs the most",
    ],
  },
  {
    id: "networkAnnotationsReport",
    routeName: "networkAnnotationsReport",
    source: "classic",
    level: "network",
    description:
      "Searchable, paginated table of every user-left annotation across the whole network - title, which report/chart it's on, source(s) and release(s) it's scoped to, whether the scope is source- or release-level, author, and created/updated timestamps.",
    keywords: [
      "network annotations",
      "all annotations",
      "notes across sources",
      "who left a note",
      "annotation list",
      "comments across network",
    ],
  },
  {
    id: "networkPerformance",
    routeName: "networkPerformance",
    source: "classic",
    level: "network",
    description:
      "Interactive pivot table of report/ETL task execution timing across the network - rows by data source, columns by R package, aggregating total time spent per task/category, for comparing how long report generation took per source.",
    keywords: [
      "network performance",
      "task execution time",
      "how long did reports take",
      "report generation time",
      "pipeline run time",
      "package timing",
    ],
  },
  {
    id: "networkDiversityReport",
    routeName: "networkDiversityReport",
    source: "classic",
    level: "network",
    description:
      "Diversity Report: charts of patient population breakdown by Ethnicity and by Race, for comparing demographic representation across the network.",
    keywords: [
      "diversity",
      "race breakdown",
      "ethnicity breakdown",
      "demographic representation",
      "population diversity",
    ],
  },
  {
    id: "networkUnmappedSourceCodes",
    routeName: "networkUnmappedSourceCodes",
    source: "classic",
    level: "network",
    description:
      "Table (plus pivot view) of source codes across the network that failed to map to a standard OMOP concept - CDM table, CDM field, the raw source value, how many data sources have it unmapped, and how many records are affected.",
    keywords: [
      "unmapped source codes",
      "unmapped codes",
      "vocabulary mapping gaps",
      "codes not mapped",
      "source values not mapped",
    ],
  },
  {
    id: "networkComparisonTool",
    routeName: "networkComparisonTool",
    source: "classic",
    level: "network",
    description:
      "Interactive tool for comparing a chosen report/metric side by side across multiple selected data sources and releases - a summary KPI table plus overlay/small-multiples charts, with an optional concept drill-down (age at first diagnosis/exposure/occurrence, conditions/drugs by type, days supply, length of era, measurement/quantity distributions, visit duration, etc.) for a specific domain and concept.",
    keywords: [
      "comparison",
      "comparison tool",
      "compare",
      "network comparison",
      "compare sources",
      "compare data sources",
      "side by side comparison",
      "cross-source comparison",
      "compare releases",
      "concept drilldown",
    ],
  },
  {
    id: "feasibility",
    routeName: "feasibility",
    source: "classic",
    level: "network",
    description:
      'Data Feasibility Report - a study-planning tool where you pick required OMOP domains (condition, drug, device, measurement, death, procedure, observation), an age range, required concepts, and visit types, and it estimates the eligible population per data source, ending in a "Data Source Feasibility Overview" with an estimated qualifying population per source.',
    keywords: [
      "feasibility",
      "study feasibility",
      "eligible population",
      "how many patients would qualify",
      "sample size estimate",
      "cohort feasibility check",
    ],
  },
  {
    id: "dataStrandReport",
    routeName: "dataStrandReport",
    source: "classic",
    level: "network",
    description:
      "Data Strand chart - for each data source, a visual strand showing what percentage of its records come from each CDM domain table, so composition can be visually compared across the network. Includes a toggleable table of data source, domain, and record count.",
    keywords: [
      "data strand",
      "domain composition",
      "percentage of records by domain",
      "compare data composition",
      "which domains does a source have data for",
    ],
  },
  {
    id: "networkDomainDensityReport",
    routeName: "networkDomainDensityReport",
    source: "classic",
    level: "network",
    description:
      "Domain Density Report: one full-width chart per CDM domain table, each with one record-volume-over-time line series per data source (using each source's latest release), so record density trends can be compared across the network per domain. The network-level counterpart of the per-release Data Density report.",
    keywords: [
      "domain density",
      "network domain density",
      "network data density",
      "records per domain across sources",
      "compare record density across sources",
      "data volume by domain across network",
      "record volume trend by domain",
    ],
  },
  {
    id: "population",
    routeName: "population",
    source: "classic",
    level: "network",
    description:
      'Network Population Overview: "Age at First Observation" (age distribution at first observation per source) and "Cumulative Observation" (years of observation vs. percent of population per source) charts/tables.',
    keywords: [
      "network population",
      "age at first observation",
      "cumulative observation",
      "years of observation",
      "population by age",
    ],
  },

  // --- source level (frontend routes.ts: children of "/cdm/:cdm") ---
  {
    id: "sourceOverview",
    routeName: "dataSourceOverview",
    source: "classic",
    level: "source",
    description:
      "Overview for one data source: a release listing table, population count trended across releases, data quality issue count trended across releases, and a data-strand chart showing % of records populated per domain over time.",
    keywords: [
      "overview",
      "source overview",
      "data source summary",
      "population trend",
      "releases for this source",
      "data strand",
      "release listing",
    ],
  },
  {
    id: "dataQualityHistory",
    routeName: "dataQualityHistory",
    source: "classic",
    level: "source",
    description:
      "Data Quality Dashboard (DQD) pass/fail check counts trended across releases, broken down by check category and by CDM domain/table, plus a delta view showing new, existing, resolved, and stable issues release over release.",
    keywords: [
      "data quality history",
      "quality trend",
      "quality over time",
      "new vs resolved issues",
      "quality by category",
      "quality by domain",
      "DQD trend",
    ],
  },
  {
    id: "domainContinuity",
    routeName: "domainContinuity",
    source: "classic",
    level: "source",
    description:
      "Record counts per clinical domain (e.g. condition, drug, procedure) tracked across release dates, to check whether each domain keeps being populated release over release without gaps.",
    keywords: [
      "domain continuity",
      "data gaps",
      "missing domain data",
      "records per domain over releases",
      "data drop-off",
    ],
  },

  // --- release level (frontend routes.ts: children of "/cdm/:cdm/:release") ---
  {
    id: "personReport",
    routeName: "person",
    source: "classic",
    level: "release",
    description:
      "Demographic breakdown for this release: total population count, male/female counts and percentages, and charts of population by age & sex, race, year of birth, and ethnicity.",
    keywords: [
      "person report",
      "demographics",
      "population",
      "age",
      "gender",
      "sex",
      "race",
      "ethnicity",
      "year of birth",
      "how many people",
      "patients",
      "population pyramid",
    ],
  },
  {
    id: "dataQualityResults",
    routeName: "dataQuality",
    source: "classic",
    level: "release",
    description:
      "Full Data Quality Dashboard (DQD) results for this specific release: an overview summary, run metadata, the detailed check-by-check results table (status, table, field, check name, category, subcategory, check level), and a pivot table for slicing results.",
    keywords: [
      "data quality",
      "quality",
      "dqd",
      "quality checks",
      "quality results",
      "failed checks",
      "check results",
      "data quality dashboard",
      "quality by table",
    ],
  },
  {
    id: "cohortsTable",
    routeName: "cohorts",
    source: "classic",
    level: "release",
    description:
      "Lists defined cohorts for this release with subject counts (# People); clicking a cohort drills into its characterization (covariate means/SDs by domain), index event breakdown by concept, and time distribution of cohort entry timing.",
    keywords: [
      "cohorts",
      "cohort list",
      "cohort definitions",
      "cohort size",
      "how many people in cohort",
      "cohort characterization",
      "index event breakdown",
      "time distribution",
    ],
  },
  {
    id: "observationPeriod",
    routeName: "observationPeriod",
    source: "classic",
    level: "release",
    description:
      "Patient observation period statistics for this release: cumulative observation time, observation periods per person, observation trends over calendar time, years of observation by age and by sex, and age at first observation by sex.",
    keywords: [
      "observation period",
      "follow-up time",
      "how long are patients observed",
      "age at first observation",
      "years of observation",
      "observation coverage",
    ],
  },
  {
    id: "location",
    routeName: "location",
    source: "classic",
    level: "release",
    description:
      "Table of person counts and percentages by location (Location ID/Name) for this release - where patients are geographically located.",
    keywords: [
      "location",
      "geography",
      "geographic distribution",
      "where are patients",
      "location report",
      "patients by location",
    ],
  },
  {
    id: "costTable",
    routeName: "costTable",
    source: "classic",
    level: "release",
    description:
      "Cost data by concept for this release - total cost, total paid, and total charge per concept, filterable by domain - plus a cost-over-time chart and a cost-by-domain breakdown chart.",
    keywords: [
      "cost",
      "costs",
      "cost table",
      "total cost",
      "total paid",
      "total charge",
      "cost by domain",
      "cost over time",
      "spending",
      "charges",
    ],
  },
  {
    id: "temporalCharacterization",
    routeName: "temporalCharacterization",
    source: "classic",
    level: "release",
    description:
      "Table of CDM concepts with a time-series stationarity/seasonality analysis - flags whether each concept's record volume over time is stationary and gives a seasonality score, searchable/sortable by table and concept.",
    keywords: [
      "temporal characterization",
      "seasonality",
      "stationary",
      "concept trends over time",
      "seasonal patterns",
      "is this concept seasonal",
    ],
  },
  {
    id: "metadata",
    routeName: "metadata",
    source: "classic",
    level: "release",
    description:
      "CDM technical metadata for this release: CDM Source Details (ETL reference, source description, vocabulary version, release dates) plus the raw OMOP METADATA table rows (concept, value, date).",
    keywords: [
      "metadata",
      "cdm metadata",
      "cdm source details",
      "etl reference",
      "vocabulary version",
      "source description",
    ],
  },
  {
    id: "death",
    routeName: "death",
    source: "classic",
    level: "release",
    description:
      "Death/mortality statistics for this release: age at death distribution, death record counts by source type, and record count/proportion of deaths broken down by age+sex+year and by calendar month.",
    keywords: [
      "death",
      "mortality",
      "age at death",
      "deaths by month",
      "deaths by year",
      "death record type",
      "when do people die in this data",
    ],
  },
  {
    id: "dataDensity",
    routeName: "dataDensity",
    source: "classic",
    level: "release",
    description:
      "Per-domain record volume for this release: domain density (record counts per domain over time) and domain records per person, both trended by date.",
    keywords: [
      "data density",
      "domain density",
      "records per domain",
      "records per person",
      "data volume by domain",
    ],
  },
  {
    id: "unmappedSourceCodes",
    routeName: "unmappedSourceCodes",
    source: "classic",
    level: "release",
    description:
      "Lists CDM fields/tables where source values map to concept_id 0 (unmapped/unknown concept) for this release, with each unmapped source value's record count, for reviewing vocabulary-mapping gaps. Includes a pivot-table view.",
    keywords: [
      "unmapped codes",
      "unmapped concepts",
      "concept 0",
      "unknown concept",
      "source values not mapped",
      "vocabulary mapping gaps",
      "unmapped source values",
      "mapping review",
    ],
  },
  {
    id: "performance",
    routeName: "performance",
    source: "classic",
    level: "release",
    description:
      "Shows how long each Achilles characterization analysis and each Cohort Diagnostics task took to run (in seconds) for this release - ETL/report-generation timing, not application runtime.",
    keywords: [
      "performance",
      "run time",
      "execution time",
      "how long did it take",
      "achilles performance",
      "cohort diagnostics performance",
      "analysis duration",
      "slow analyses",
    ],
  },

  ...domainTableEntries,

  // --- Strategus (Postgres-backed) ---
  {
    id: "characterizationHome",
    routeName: "characterization",
    source: "strategus",
    level: "release",
    description:
      "Strategus characterization data - cohort comparisons, risk factors, incidence, and related analyses.",
    keywords: [
      "characterization",
      "risk factors",
      "incidence",
      "prevalence",
      "cohort comparison",
      "dechallenge",
      "rechallenge",
      "time to event",
    ],
  },
];

export function getReportEntry(id: string): ReportEntry | undefined {
  return reportRegistry.find((entry) => entry.id === id);
}

const STOPWORDS = new Set(
  "a an and are at by do does for from how i in is it me my of on or per report reports see show that the there this to what where which with".split(
    " ",
  ),
);

const WEAK_WORDS = new Set(
  "access count concept data frequency number record source table trend time".split(
    " ",
  ),
);
const WEAK_WEIGHT = 0.25;
const MIN_SCORE = 0.3;

function tokenize(text: string): Set<string> {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return new Set(
    words
      .filter((word) => !STOPWORDS.has(word))
      .map((word) => {
        if (word.length > 4 && word.endsWith("ies"))
          return `${word.slice(0, -3)}y`;
        if (word.length > 3 && word.endsWith("s") && !/(ss|is|us)$/.test(word))
          return word.slice(0, -1);
        return word;
      }),
  );
}

function weigh(tokens: Iterable<string>): number {
  let total = 0;
  for (const token of tokens) total += WEAK_WORDS.has(token) ? WEAK_WEIGHT : 1;
  return total;
}

export function matchRegistry(
  query: string,
  { preferSingleSource = false }: { preferSingleSource?: boolean } = {},
): ReportEntry[] {
  const queryTokens = tokenize(query);
  if (queryTokens.size === 0) return [];
  const queryWeight = weigh(queryTokens);

  return reportRegistry
    .map((entry) => {
      const scores = entry.keywords.map((keyword) => {
        const keywordTokens = tokenize(keyword);
        const shared = weigh(
          [...keywordTokens].filter((token) => queryTokens.has(token)),
        );
        const keywordWeight = weigh(keywordTokens);
        const overlap = (2 * shared) / (queryWeight + keywordWeight);
        return shared > 0 && shared === keywordWeight ? overlap + 1 : overlap;
      });
      const best = Math.max(...scores);
      const penalty = preferSingleSource && entry.level === "network" ? 0.2 : 0;
      return { entry, best, score: best - penalty };
    })
    .filter(({ best }) => best >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}

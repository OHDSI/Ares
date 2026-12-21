import {
  mdiAlphaMCircleOutline,
  mdiChartLine,
  mdiChartTimeline,
  mdiCompareHorizontal,
  mdiCurrencyUsd,
  mdiDatabaseSearch,
  mdiDna,
  mdiEyeCircleOutline,
  mdiHeartFlash,
  mdiHeartOffOutline,
  mdiHistory,
  mdiHospitalBuilding,
  mdiMapMarkerOutline,
  mdiNeedle,
  mdiNoteTextOutline,
  mdiPill,
  mdiShape,
  mdiSigmaLower,
  mdiSpeedometer,
  mdiTable,
  mdiAccountGroupOutline,
  mdiTextBoxMultipleOutline,
  mdiAccountOutline,
  mdiTestTube,
  mdiTransitConnectionVariant,
  mdiVirusOutline,
} from "@mdi/js";

import {
  FETCH_FILES,
  FETCH_MULTIPLE_FILES_BY_RELEASE,
  FETCH_MULTIPLE_FILES_BY_SOURCE,
} from "../model/store/actions.type";
import { FETCH_WEBAPI_INFO } from "@/shared/api/webAPI/data/store/actions.type";
import {
  ACHILLES_PERFORMANCE,
  CDM_SOURCE,
  COHORT_CHARACTERIZATION,
  COHORT_DIAGNOSTICS_PERFORMANCE,
  COHORT_INDEX,
  COHORT_INDEX_EVENT_BREAKDOWN,
  COHORT_TEMPORAL_COVARIATE_DISTRIBUTION,
  CONCEPT,
  COST_CONCEPT,
  COST_DOMAIN_SUMMARY,
  COST_TIMESERIES,
  DEATH,
  DENSITY_DOMAIN_PERSON,
  DENSITY_RECORDS_PERSON,
  DENSITY_TOTAL,
  DOMAIN_DRUG_STRATIFICATION,
  DOMAIN_ISSUES,
  DOMAIN_SUMMARY,
  DOMAIN_VISIT_STRATIFICATION,
  LOCATION,
  METADATA,
  NETWORK_COST_INDEX,
  NETWORK_PERFORMANCE,
  NETWORK_QUALITY_SUMMARY,
  NETWORK_UNMAPPED_SOURCE_CODES,
  OBSERVATION_PERIOD,
  PERSON,
  QUALITY_COMPLETENESS,
  QUALITY_DELTA,
  QUALITY_INDEX,
  QUALITY_RESULTS,
  RECORDS_DOMAIN,
  SOURCE_CONCEPT,
  SOURCE_HISTORY_INDEX,
  TEMPORAL_CHARACTERIZATION,
} from "@/shared/config/files";
import environment from "@/shared/api/environment";
import { t } from "@/shared/i18n";
import { formatComma, formatPercent } from "@/shared/lib/formatters";

import dataStrandReport from "../model/store/postprocessing/networkDataStrandReport";
import population from "../model/store/postprocessing/networkPopulationReport";
import networkComparisonTool from "../model/store/postprocessing/networkComparisonTool";
import death from "../model/store/postprocessing/deathReport";
import person from "../model/store/postprocessing/personReport";
import sourceConceptOverlay from "../model/store/postprocessing/sourceConceptReport";
import dataQuality from "../model/store/postprocessing/dataQualityResults";
import unmappedSourceCodes from "../model/store/postprocessing/unmappedSourceCodes";
import dataDensity from "../model/store/postprocessing/dataDensity";
import metadata from "../model/store/postprocessing/metadata";
import observationPeriod from "../model/store/postprocessing/observationPeriod";
import performance from "../model/store/postprocessing/performance";
import domainContinuity from "../model/store/postprocessing/domainContinuity";
import networkDiversityReport from "../model/store/postprocessing/networkDiversityReport";
import concept from "../model/store/postprocessing/conceptReport";
import domainTable from "../model/store/postprocessing/domainTable";
import feasibility from "../model/store/postprocessing/feasibility";
import networkUnmappedSourceCodes from "../model/store/postprocessing/networkUnmappedSourceCodes";
import cohorts from "../model/store/postprocessing/cohorts";
import networkConceptDashboard from "../model/store/postprocessing/networkConceptDashboard";
import dataSourceOverview from "../model/store/postprocessing/dataSourceOverview";
import costTable from "../model/store/postprocessing/costTable";
import costDrilldown from "../model/store/postprocessing/costDrilldown";
import getEChartsNetworkCumulative from "@/pages/reports/network/NetworkPopulationReport/charts/cumulativeObservation/networkCumulative";
import getEChartsComparisonBirthYear from "@/pages/reports/network/NetworkComparisonTool/charts/birthYearOverlay";
import getEChartsComparisonObservedByMonth from "@/pages/reports/network/NetworkComparisonTool/charts/observedByMonthOverlay";
import getEChartsComparisonDeathRecordProportionByMonth from "@/pages/reports/network/NetworkComparisonTool/charts/deathRecordProportionByMonthOverlay";
import getEChartsOptionAgeSex from "@/pages/reports/release/PersonReport/charts/PopulationByAgeSex/personAgeSex";
import getEChartsOptionAgeAtDeath from "@/pages/reports/release/DeathReport/charts/AgeAtDeath/ageAtDeath";
import getEChartsOptionObservationByAgeSex from "@/pages/reports/release/ObservationPeriodReport/charts/AgeAtFirstObservationBySex/observationByAgeSex";
import getEChartsOptionObservationByAge from "@/pages/reports/release/ObservationPeriodReport/charts/YearsOfObservationByAge/observationByAge";
import getEChartsOptionYearsObservationBySex from "@/pages/reports/release/ObservationPeriodReport/charts/YearsOfObservationBySex/yearsObservationBySex";

type LoadConfig = { loadMethod: string; payload: any };
type ExplorerFolder = "Data Network" | "Data Source" | "Data Source Release";

interface ExplorerEntry {
  folder: ExplorerFolder;
  icon: string;
  label: string;
  webApiRequired?: boolean;
  childName?: string;
  domainChildren?: Array<{ icon: string; label: string; domain: string }>;
}

export interface ComparisonMetric {
  name: string;
  value: string;
  sortable?: boolean;
  link?: boolean;
  processingFunction?: (value: any) => string;
  type: "numeric" | "categorical";
  unit?: "count" | "percent";
}

export interface ComparisonTablePanel {
  name: string;
  kind: "table";
  sourceField: string;
  rowHeader: { name: string; value: string };
  rowKey?: string;
  rowId: string;
  showDrillDown?: boolean;
  metrics: ComparisonMetric[];
}

export interface ComparisonOverlayChartPanel {
  /** Identifier: also used to build the chart DOM id. Not translated. */
  name: string;
  /** Translated display text. */
  label: string;
  kind: "overlay-chart";
  sourceField: string;
  chartSpec: (params: {
    data: any[];
    minMax?: string;
    zeroBaseline?: boolean;
  }) => any;
}

export interface ComparisonSmallMultiplesPanel {
  /** Identifier: also used to build the chart DOM id. Not translated. */
  name: string;
  /** Translated display text. */
  label: string;
  kind: "small-multiples";
  sourceField: string;
  chartSpec: (params: {
    data: any[];
    minMax?: string;
    zeroBaseline?: boolean;
  }) => any;
}

export type ComparisonPanel =
  | ComparisonTablePanel
  | ComparisonOverlayChartPanel
  | ComparisonSmallMultiplesPanel;

export interface ComparisonDescriptor {
  reportLabel: string;
  reportValue: string;
  queryReportKey?: string;
  files: string[];
  duckdbSupported?: boolean;
  indexTableName: string;
  drilldownKind?: "concept" | "cohort";
  domainOptions?: { name: string; value: string }[];
  kpis?: ComparisonMetric[];
  panels: ComparisonPanel[];
}

export interface ViewDescriptor {
  name: string;
  loadConfig?: LoadConfig | ((params: { files?: any[] }) => LoadConfig);
  postprocessor?: (data: any) => any;
  charts?: string[];
  errorMessage?: string;
  explorer?: ExplorerEntry;
  comparison?: ComparisonDescriptor;
}

export const viewRegistry: ViewDescriptor[] = [
  {
    name: "dataQuality",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: QUALITY_RESULTS, required: true }] },
    },
    postprocessor: dataQuality,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Source Release",
      icon: mdiSigmaLower,
      label: t("explorer.reports.dataQuality"),
    },
  },
  {
    name: "person",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: PERSON, required: true }] },
    },
    postprocessor: person,
    charts: [
      "viz-populationAgeSexPerson",
      "viz-race",
      "viz-birthyearnote",
      "viz-ethnicity",
    ],
    errorMessage: t("explorer.errors.filesNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.person"),
      reportValue: PERSON,
      files: [PERSON],
      indexTableName: "person",
      kpis: [
        {
          name: t("explorer.comparison.numPersons"),
          value: "numPersons",
          processingFunction: formatComma,
          type: "numeric",
          unit: "count",
        },
        {
          name: t("explorer.comparison.pctMale"),
          value: "genderMalePct",
          processingFunction: formatPercent,
          type: "numeric",
          unit: "percent",
        },
        {
          name: t("explorer.comparison.pctFemale"),
          value: "genderFemalePct",
          processingFunction: formatPercent,
          type: "numeric",
          unit: "percent",
        },
      ],
      panels: [
        {
          name: t("explorer.comparison.populationByRace"),
          kind: "table",
          sourceField: "personData.RACE_DATA",
          rowHeader: { name: t("common.race"), value: "CONCEPT_NAME" },
          rowKey: "CONCEPT_ID",
          rowId: "CONCEPT_ID",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.numPersons"),
              value: "COUNT_VALUE",
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
          ],
        },
        {
          name: t("explorer.comparison.populationByEthnicity"),
          kind: "table",
          sourceField: "personData.ETHNICITY_DATA",
          rowHeader: { name: t("common.ethnicity"), value: "CONCEPT_NAME" },
          rowKey: "CONCEPT_ID",
          rowId: "CONCEPT_ID",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.numPersons"),
              value: "COUNT_VALUE",
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
          ],
        },
        {
          name: "Population by Year of Birth",
          label: t("explorer.comparison.populationByYearOfBirth"),
          kind: "overlay-chart",
          sourceField: "personData.BIRTH_YEAR_DATA",
          chartSpec: getEChartsComparisonBirthYear,
        },
        {
          name: "Population by Age & Sex",
          label: t("explorer.comparison.populationByAgeAndSex"),
          kind: "small-multiples",
          sourceField: "genSexData",
          chartSpec: getEChartsOptionAgeSex,
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiAccountOutline,
      label: t("explorer.reports.person"),
    },
  },
  {
    name: "domainTable",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: DOMAIN_SUMMARY, required: true },
          { name: DOMAIN_ISSUES, required: true },
          { name: DOMAIN_DRUG_STRATIFICATION, required: false },
          { name: DOMAIN_VISIT_STRATIFICATION, required: false },
          { name: METADATA, required: false },
        ],
      },
    },
    postprocessor: domainTable,
    charts: ["viz-recordproportionbymonth"],
    errorMessage: t("explorer.errors.filesNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.domainTable"),
      reportValue: DOMAIN_SUMMARY,
      queryReportKey: "domain",
      files: [DOMAIN_SUMMARY],
      indexTableName: "domainTable",
      drilldownKind: "concept",
      domainOptions: [
        {
          name: t("explorer.comparison.conditionOccurrence"),
          value: "condition_occurrence",
        },
        { name: t("explorer.comparison.conditionEra"), value: "condition_era" },
        { name: t("explorer.comparison.drugExposure"), value: "drug_exposure" },
        { name: t("explorer.comparison.drugEras"), value: "drug_era" },
        {
          name: t("explorer.comparison.visitOccurrence"),
          value: "visit_occurrence",
        },
        { name: t("explorer.comparison.visitDetail"), value: "visit_detail" },
        { name: t("explorer.comparison.measurements"), value: "measurement" },
        { name: t("explorer.comparison.observations"), value: "observation" },
        {
          name: t("explorer.comparison.procedureOccurrence"),
          value: "procedure_occurrence",
        },
        {
          name: t("explorer.comparison.deviceExposure"),
          value: "device_exposure",
        },
      ],
      panels: [
        {
          name: t("explorer.comparison.domainTable"),
          kind: "table",
          sourceField: "domainTable",
          rowHeader: { name: t("common.conceptName"), value: "CONCEPT_NAME" },
          rowId: "CONCEPT_ID",
          showDrillDown: true,
          metrics: [
            {
              name: t("explorer.comparison.numPersons"),
              value: "NUM_PERSONS",
              link: true,
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
            {
              name: t("explorer.comparison.pctPersons"),
              value: "PERCENT_PERSONS",
              sortable: true,
              processingFunction: formatPercent,
              type: "numeric",
              unit: "percent",
            },
          ],
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiTable,
      label: t("explorer.reports.domains"),
      childName: "concept",
      domainChildren: [
        {
          icon: mdiVirusOutline,
          label: t("explorer.reports.conditions"),
          domain: "condition_occurrence",
        },
        {
          icon: mdiVirusOutline,
          label: t("explorer.reports.conditionEras"),
          domain: "condition_era",
        },
        {
          icon: mdiPill,
          label: t("explorer.reports.drugs"),
          domain: "drug_exposure",
        },
        {
          icon: mdiPill,
          label: t("explorer.reports.drugEras"),
          domain: "drug_era",
        },
        {
          icon: mdiHospitalBuilding,
          label: t("explorer.reports.visitOccurrence"),
          domain: "visit_occurrence",
        },
        {
          icon: mdiHospitalBuilding,
          label: t("explorer.reports.visitDetail"),
          domain: "visit_detail",
        },
        {
          icon: mdiTestTube,
          label: t("explorer.reports.measurements"),
          domain: "measurement",
        },
        {
          icon: mdiEyeCircleOutline,
          label: t("explorer.reports.observations"),
          domain: "observation",
        },
        {
          icon: mdiNeedle,
          label: t("explorer.reports.procedures"),
          domain: "procedure_occurrence",
        },
        {
          icon: mdiHeartFlash,
          label: t("explorer.reports.deviceExposures"),
          domain: "device_exposure",
        },
      ],
    },
  },
  {
    name: "cohorts",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [{ name: COHORT_INDEX, required: true }],
        duckdb_supported: true,
      },
    },
    postprocessor: cohorts,
    errorMessage: t("explorer.errors.filesNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.cohortTable"),
      reportValue: COHORT_INDEX,
      queryReportKey: "cohort",
      files: [COHORT_INDEX],
      duckdbSupported: true,
      indexTableName: "cohorts",
      drilldownKind: "cohort",
      panels: [
        {
          name: t("explorer.comparison.cohortTable"),
          kind: "table",
          sourceField: COHORT_INDEX,
          rowHeader: {
            name: t("explorer.comparison.cohortName"),
            value: "cohort_name",
          },
          rowId: "cohort_id",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.numPersons"),
              value: "cohort_subjects",
              link: true,
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
          ],
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiAccountGroupOutline,
      label: t("explorer.reports.cohorts"),
    },
  },
  {
    name: "dataDensity",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: DENSITY_TOTAL, required: true },
          { name: DENSITY_RECORDS_PERSON, required: true },
        ],
      },
    },
    postprocessor: dataDensity,
    charts: ["viz-densityOverview", "viz-recordsperperson"],
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Source Release",
      icon: mdiChartLine,
      label: t("explorer.reports.dataDensity"),
    },
  },
  {
    name: "observationPeriod",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: OBSERVATION_PERIOD, required: true }] },
    },
    postprocessor: observationPeriod,
    charts: [
      "viz-ageatfirstobservation",
      "viz-agebysex",
      "viz-cumulativeobservation",
      "viz-observationbymonth",
      "viz-observationbyage",
      "viz-observationbysex",
    ],
    errorMessage: t("explorer.errors.filesNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.observationPeriod"),
      reportValue: OBSERVATION_PERIOD,
      files: [OBSERVATION_PERIOD],
      indexTableName: "observationPeriod",
      panels: [
        {
          name: t("explorer.comparison.observationPeriodsPerPerson"),
          kind: "table",
          sourceField: "personPeriods",
          rowHeader: {
            name: t("explorer.comparison.numObservationPeriods"),
            value: "CONCEPT_NAME",
          },
          rowKey: "CONCEPT_ID",
          rowId: "CONCEPT_ID",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.numPeople"),
              value: "COUNT_VALUE",
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
            {
              name: t("explorer.comparison.pctOfPeople"),
              value: "PERCENT_PEOPLE",
              sortable: true,
              processingFunction: (v) => `${v}%`,
              type: "numeric",
              unit: "count",
            },
          ],
        },
        {
          name: "Cumulative Observation",
          label: t("explorer.comparison.cumulativeObservation"),
          kind: "overlay-chart",
          sourceField: "observationPeriodData.CUMULATIVE_DURATION",
          chartSpec: getEChartsNetworkCumulative,
        },
        {
          name: "Observed by Month",
          label: t("explorer.comparison.observedByMonth"),
          kind: "overlay-chart",
          sourceField: "observationPeriodData.OBSERVED_BY_MONTH",
          chartSpec: getEChartsComparisonObservedByMonth,
        },
        {
          name: "Age at First Observation by Sex",
          label: t("explorer.comparison.ageAtFirstObservationBySex"),
          kind: "small-multiples",
          sourceField: "observationPeriodData.AGE_BY_GENDER",
          chartSpec: getEChartsOptionObservationByAgeSex,
        },
        {
          name: "Years of Observation by Age",
          label: t("explorer.comparison.yearsOfObservationByAge"),
          kind: "small-multiples",
          sourceField: "observationPeriodData.OBSERVATION_PERIOD_LENGTH_BY_AGE",
          chartSpec: getEChartsOptionObservationByAge,
        },
        {
          name: "Years of Observation by Sex",
          label: t("explorer.comparison.yearsOfObservationBySex"),
          kind: "small-multiples",
          sourceField:
            "observationPeriodData.OBSERVATION_PERIOD_LENGTH_BY_GENDER",
          chartSpec: getEChartsOptionYearsObservationBySex,
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiEyeCircleOutline,
      label: t("explorer.reports.observationPeriod"),
    },
  },
  {
    name: "costTable",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: COST_DOMAIN_SUMMARY, required: true },
          { name: COST_TIMESERIES, required: true },
        ],
      },
    },
    postprocessor: costTable,
    charts: ["viz-costtime"],
    errorMessage: t("explorer.errors.costNotAvailable"),
    comparison: {
      reportLabel: t("explorer.reports.costTable"),
      reportValue: COST_DOMAIN_SUMMARY,
      queryReportKey: "cost",
      files: [COST_DOMAIN_SUMMARY, COST_TIMESERIES],
      indexTableName: "costTable",
      drilldownKind: "concept",
      domainOptions: [
        { name: t("explorer.comparison.drug"), value: "drug" },
        { name: t("explorer.comparison.visits"), value: "visit" },
        { name: t("explorer.comparison.procedures"), value: "procedure" },
      ],
      panels: [
        {
          name: t("explorer.comparison.costTable"),
          kind: "table",
          sourceField: "costTable",
          rowHeader: { name: t("common.conceptName"), value: "CONCEPT_NAME" },
          rowId: "CONCEPT_ID",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.totalCost"),
              value: "TOTAL_COST",
              link: true,
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
          ],
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiCurrencyUsd,
      label: t("explorer.reports.costTable"),
    },
  },
  {
    name: "costDrilldown",
    loadConfig: (params) => ({
      loadMethod: FETCH_FILES,
      payload: {
        files: environment.DUCKDB_ENABLED
          ? params.files
          : [
              { name: COST_CONCEPT, required: true },
              { name: COST_DOMAIN_SUMMARY, required: true },
            ],
        duckdb_supported: true,
      },
    }),
    postprocessor: costDrilldown,
    errorMessage: t("explorer.errors.costNotAvailableDrilldown"),
  },
  {
    name: "location",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: LOCATION, required: true }] },
    },
    errorMessage: t("explorer.errors.locationNotAvailable"),
    explorer: {
      folder: "Data Source Release",
      icon: mdiMapMarkerOutline,
      label: t("explorer.reports.location"),
    },
  },

  // Network

  {
    name: "networkComparisonTool",
    postprocessor: networkComparisonTool,
    explorer: {
      folder: "Data Network",
      icon: mdiCompareHorizontal,
      label: t("explorer.reports.networkComparisonTool"),
    },
  },
  {
    name: "networkAnnotationsReport",
    explorer: {
      folder: "Data Network",
      icon: mdiNoteTextOutline,
      label: t("explorer.reports.networkAnnotationsReport"),
    },
  },
  {
    name: "feasibility",
    loadConfig: {
      loadMethod: FETCH_MULTIPLE_FILES_BY_SOURCE,
      payload: {
        files: [
          {
            name: OBSERVATION_PERIOD,
            instanceParams: [{ domain: "visit_occurrence" }],
          },
          { name: PERSON, instanceParams: [{ domain: "visit_occurrence" }] },
          {
            name: DENSITY_DOMAIN_PERSON,
            instanceParams: [{ domain: "visit_occurrence" }],
          },
          {
            name: DOMAIN_SUMMARY,
            instanceParams: [{ domain: "visit_occurrence" }],
          },
        ],
      },
    },

    postprocessor: feasibility,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiDatabaseSearch,
      label: t("explorer.reports.dataSourceFeasibility"),
    },
  },
  {
    name: "webApi",
    loadConfig: {
      loadMethod: FETCH_WEBAPI_INFO,
      payload: {},
    },
    explorer: {
      folder: "Data Network",
      icon: mdiDatabaseSearch,
      label: t("explorer.reports.webApi"),
      webApiRequired: true,
    },
  },
  {
    name: "networkPerformance",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: NETWORK_PERFORMANCE, required: true }] },
    },
    errorMessage: t("explorer.errors.networkPerformanceNotFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiSpeedometer,
      label: t("explorer.reports.networkPerformance"),
    },
  },

  // Source

  {
    name: "dataQualityHistory",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: QUALITY_INDEX, required: true },
          { name: QUALITY_DELTA, required: false },
        ],
      },
    },
    charts: [
      "viz-dataqualityresults",
      "viz-sourcedataqualityresultsbycategory",
      "viz-sourcedataqualityresultsbydomain",
    ],
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Source",
      icon: mdiHistory,
      label: t("explorer.reports.dataQualityHistory"),
    },
  },
  {
    name: "dataSourceOverview",
    loadConfig: {
      loadMethod: FETCH_MULTIPLE_FILES_BY_RELEASE,
      payload: {
        files: [{ name: RECORDS_DOMAIN }],
      },
    },
    postprocessor: dataSourceOverview,
    charts: ["issues_releases", "population_releases"],
    errorMessage: t("explorer.errors.recordsByDomainNotFound"),
    explorer: {
      folder: "Data Source",
      icon: mdiTable,
      label: t("explorer.reports.dataSourceOverview"),
    },
  },
  {
    name: "domainContinuity",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: SOURCE_HISTORY_INDEX, required: true }] },
    },
    postprocessor: domainContinuity,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Source",
      icon: mdiChartTimeline,
      label: t("explorer.reports.domainContinuity"),
    },
  },
  {
    name: "sourceConceptOverlay",
    loadConfig: (params) => ({
      loadMethod: FETCH_MULTIPLE_FILES_BY_RELEASE,
      payload: {
        files: environment.DUCKDB_ENABLED
          ? params.files
          : [{ name: SOURCE_CONCEPT }],
        duckdb_supported: true,
      },
    }),
    postprocessor: sourceConceptOverlay,
    charts: ["viz-sourcerecordproportionbymonth"],
    errorMessage: t("explorer.errors.filesNotFound"),
  },

  // Release (continued)

  {
    name: "death",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: DEATH, required: true }] },
    },
    postprocessor: death,
    charts: [
      "viz-ageatdeath",
      "viz-deathbytype",
      "viz-recordproportionbyagesexyear",
      "viz-deathrecordproportionbymonth",
    ],
    errorMessage: t("explorer.errors.filesNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.death"),
      reportValue: DEATH,
      files: [DEATH],
      indexTableName: "death",
      panels: [
        {
          name: t("explorer.comparison.deathByType"),
          kind: "table",
          sourceField: "DEATH_BY_TYPE",
          rowHeader: {
            name: t("explorer.comparison.type"),
            value: "CONCEPT_NAME",
          },
          rowKey: "CONCEPT_ID",
          rowId: "CONCEPT_ID",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.numRecords"),
              value: "COUNT_VALUE",
              sortable: true,
              processingFunction: formatComma,
              type: "numeric",
              unit: "count",
            },
          ],
        },
        {
          name: "Record Count Proportion by Month",
          label: t("explorer.comparison.recordCountProportionByMonth"),
          kind: "overlay-chart",
          sourceField: "PREVALENCE_BY_MONTH",
          chartSpec: getEChartsComparisonDeathRecordProportionByMonth,
        },
        {
          name: "Age at Death",
          label: t("explorer.comparison.ageAtDeath"),
          kind: "small-multiples",
          sourceField: "AGE_AT_DEATH",
          chartSpec: getEChartsOptionAgeAtDeath,
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiHeartOffOutline,
      label: t("explorer.reports.death"),
    },
  },
  {
    name: "unmappedSourceCodes",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: QUALITY_COMPLETENESS, required: true }] },
    },
    postprocessor: unmappedSourceCodes,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Source Release",
      icon: mdiTransitConnectionVariant,
      label: t("explorer.reports.unmappedSourceCodes"),
    },
  },
  {
    name: "metadata",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: METADATA, required: true },
          { name: CDM_SOURCE, required: true },
        ],
      },
    },
    postprocessor: metadata,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Source Release",
      icon: mdiAlphaMCircleOutline,
      label: t("explorer.reports.metadata"),
    },
  },
  {
    name: "temporalCharacterization",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: TEMPORAL_CHARACTERIZATION, required: true }] },
    },
    errorMessage: t("explorer.errors.temporalCharacterizationNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.temporalCharacterization"),
      reportValue: TEMPORAL_CHARACTERIZATION,
      files: [TEMPORAL_CHARACTERIZATION],
      indexTableName: "temporalCharacterization",
      panels: [
        {
          name: t("explorer.comparison.temporalCharacterization"),
          kind: "table",
          sourceField: TEMPORAL_CHARACTERIZATION,
          rowHeader: { name: t("common.conceptName"), value: "CONCEPT_NAME" },
          rowKey: "CONCEPT_ID",
          rowId: "CONCEPT_ID",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.seasonalityScore"),
              value: "SEASONALITY_SCORE",
              sortable: true,
              type: "numeric",
              unit: "count",
            },
            {
              name: t("explorer.comparison.isStationary"),
              value: "IS_STATIONARY",
              sortable: true,
              type: "categorical",
            },
          ],
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiTextBoxMultipleOutline,
      label: t("explorer.reports.temporalCharacterization"),
    },
  },
  {
    name: "performance",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: ACHILLES_PERFORMANCE, required: true },
          { name: COHORT_DIAGNOSTICS_PERFORMANCE, required: false },
        ],
      },
    },
    postprocessor: performance,
    errorMessage: t("explorer.errors.filesNotFound"),
    comparison: {
      reportLabel: t("explorer.reports.performance"),
      reportValue: ACHILLES_PERFORMANCE,
      files: [ACHILLES_PERFORMANCE],
      indexTableName: "performance",
      panels: [
        {
          name: t("explorer.comparison.performance"),
          kind: "table",
          sourceField: "achilles_performance",
          rowHeader: {
            name: t("explorer.comparison.analysisName"),
            value: "analysis_name",
          },
          rowKey: "analysis_id",
          rowId: "analysis_id",
          showDrillDown: false,
          metrics: [
            {
              name: t("explorer.comparison.durationSeconds"),
              value: "elapsed_seconds",
              sortable: true,
              type: "numeric",
              unit: "count",
            },
          ],
        },
      ],
    },
    explorer: {
      folder: "Data Source Release",
      icon: mdiSpeedometer,
      label: t("explorer.reports.performance"),
    },
  },

  // Network (continued)

  {
    name: "overview",
    explorer: {
      folder: "Data Network",
      icon: mdiTable,
      label: t("explorer.reports.overview"),
    },
  },
  {
    name: "networkDataQuality",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: NETWORK_QUALITY_SUMMARY, required: true }] },
    },
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiSigmaLower,
      label: t("explorer.reports.qualityAssessment"),
    },
  },
  {
    name: "networkCostReport",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: { files: [{ name: NETWORK_COST_INDEX, required: true }] },
    },
    errorMessage: t("explorer.errors.networkCostIndexNotAvailable"),
    explorer: {
      folder: "Data Network",
      icon: mdiCurrencyUsd,
      label: t("explorer.reports.networkCostReport"),
    },
  },
  {
    name: "population",
    loadConfig: {
      loadMethod: FETCH_MULTIPLE_FILES_BY_SOURCE,
      payload: {
        files: [{ name: OBSERVATION_PERIOD, instanceParams: [{}] }],
      },
    },
    postprocessor: population,
    errorMessage: t("explorer.errors.noFilesFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiChartLine,
      label: t("explorer.reports.populationOverview"),
    },
  },
  {
    name: "networkDiversityReport",
    loadConfig: {
      loadMethod: FETCH_MULTIPLE_FILES_BY_SOURCE,
      payload: {
        files: [{ name: PERSON, instanceParams: [{}] }],
      },
    },
    postprocessor: networkDiversityReport,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiShape,
      label: t("explorer.reports.networkDiversityReport"),
    },
  },
  {
    name: "dataStrandReport",
    loadConfig: {
      loadMethod: FETCH_MULTIPLE_FILES_BY_SOURCE,
      payload: {
        files: [{ name: RECORDS_DOMAIN, instanceParams: [{}] }],
      },
    },
    postprocessor: dataStrandReport,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiDna,
      label: t("explorer.reports.dataStrandReport"),
    },
  },
  {
    name: "networkUnmappedSourceCodes",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [{ name: NETWORK_UNMAPPED_SOURCE_CODES, required: true }],
      },
    },
    postprocessor: networkUnmappedSourceCodes,
    errorMessage: t("explorer.errors.filesNotFound"),
    explorer: {
      folder: "Data Network",
      icon: mdiTable,
      label: t("explorer.reports.unmappedSourceCodes"),
    },
  },

  // not used
  {
    name: "networkConcept",
    loadConfig: (params) => ({
      loadMethod: FETCH_MULTIPLE_FILES_BY_SOURCE,
      payload: {
        files: environment.DUCKDB_ENABLED
          ? params.files
          : [{ name: CONCEPT, instanceParams: [{}] }],
        duckdb_supported: true,
      },
    }),
    errorMessage: t("explorer.errors.filesNotFound"),
  },
  {
    name: "networkConceptDashboard",
    postprocessor: networkConceptDashboard,
  },
  {
    // Not used
    name: "cohortReport",
    loadConfig: {
      loadMethod: FETCH_FILES,
      payload: {
        files: [
          { name: COHORT_CHARACTERIZATION, required: true },
          { name: COHORT_INDEX_EVENT_BREAKDOWN, required: true },
          { name: COHORT_TEMPORAL_COVARIATE_DISTRIBUTION, required: true },
        ],
        duckdb_supported: true,
      },
    },
    charts: ["viz-beforeIndex", "viz-afterIndex", "viz-between"],
    errorMessage: t("explorer.errors.filesNotFound"),
  },
  {
    // not used
    name: "concept",
    loadConfig: (params) => ({
      loadMethod: FETCH_FILES,
      payload: {
        files: environment.DUCKDB_ENABLED
          ? params.files
          : [
              { name: DOMAIN_SUMMARY, required: true },
              { name: CONCEPT, required: true },
            ],
        duckdb_supported: true,
      },
    }),
    postprocessor: concept,
    errorMessage: t("explorer.errors.conceptFileMissing"),
  },
];

// Derived registries

export function getFilesByView(params: { files?: any[] } = { files: [] }) {
  return Object.fromEntries(
    viewRegistry
      .filter((v) => v.loadConfig)
      .map((v) => [
        v.name,
        typeof v.loadConfig === "function"
          ? v.loadConfig(params)
          : v.loadConfig,
      ]),
  );
}

export const postprocessingRegistry: Record<string, (data: any) => any> =
  Object.fromEntries(
    viewRegistry
      .filter((v) => v.postprocessor)
      .map((v) => [v.name, v.postprocessor]),
  );

export const pageChartsRegistry: Record<string, string[]> = Object.fromEntries(
  viewRegistry.filter((v) => v.charts?.length).map((v) => [v.name, v.charts]),
);

export function getViewErrorMessage(routeName: string): string | undefined {
  return viewRegistry.find((v) => v.name === routeName)?.errorMessage;
}

export function getComparableReports() {
  return viewRegistry
    .filter((v) => v.comparison)
    .map((v) => ({
      name: v.comparison.reportLabel,
      value: v.comparison.reportValue,
    }));
}

export const comparisonRegistry: Record<
  string,
  ComparisonDescriptor & { viewName: string }
> = Object.fromEntries(
  viewRegistry
    .filter((v) => v.comparison)
    .map((v) => [
      v.comparison.reportValue,
      { ...v.comparison, viewName: v.name },
    ]),
);

export function getExplorerReports() {
  const result: any[] = [];
  for (const v of viewRegistry) {
    if (!v.explorer) continue;
    const { folder, icon, label, webApiRequired, childName, domainChildren } =
      v.explorer;
    const item: any = { folder, icon, name: label, routeName: v.name };
    if (webApiRequired) item.webApiRequired = true;
    if (childName) {
      item.childName = childName;
      item.domain = true;
    }
    if (domainChildren) {
      item.reports = domainChildren.map((d) => ({
        folder,
        icon: d.icon,
        name: d.label,
        routeName: v.name,
        domain: d.domain,
      }));
    }
    result.push(item);
  }
  return result;
}

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import dbInstance from "#config/duckdbConnection.js";
import { searchAnnotationsForAi } from "#controllers/annotations.js";
import logger from "#utils/logger.js";
import { matchRegistry, reportRegistry } from "#services/ai/reportRegistry.js";
import { buildReportUrl } from "#services/ai/buildReportUrl.js";
import { resolveLatestSchema } from "#services/ai/entityResolution.js";
import { qaOutputSchemas } from "#services/ai/qaOutputSchemas.js";
import {
  qaToolSchemas,
  getRiskFactorFiltersAnswer,
  getBinaryRiskFactorsAnswer,
  getContinuousRiskFactorsAnswer,
  getIncidenceRatesAnswer,
  getCaseCountsAnswer,
  getCaseTargetCountsAnswer,
  getBinaryCaseSeriesAnswer,
  getContinuousCaseSeriesAnswer,
  getDechallengeRechallengeAnswer,
  getDechallengeRechallengeFailsAnswer,
  getTimeToEventSourcesAnswer,
  getTimeToEventAnswer,
  getOutcomeDataAvailabilityAnswer,
  listCharacterizationCohortsAnswer,
  listCharacterizationOutcomesAnswer,
  QaToolError,
} from "#services/ai/qaTools.js";
import { jsonResult, errorResult } from "#mcp/toolResult.js";

/**
 * Every qa_* / list_characterization_* handler throws a QaToolError carrying
 * whatever report link is still resolvable from the context gathered before
 * the failure (see qaTools.ts) - surface it here so a failed tool call still
 * points the user at ARES instead of leaving them with nothing to click.
 */
function toErrorResult(error: unknown, label: string) {
  const message = error instanceof Error ? error.message : String(error);
  logger.error(`mcp ${label}: ${message}`);
  return errorResult(
    message,
    error instanceof QaToolError ? error.sourceUrl : undefined,
  );
}

const ANNOTATIONS_ENABLED = process.env["ANNOTATIONS_ENABLED"] !== "false";

const ARES_INSTRUCTIONS = [
  `ARES (A Research Exploration System) is a web app for exploring and assessing observational healthcare data standardized to the OMOP Common Data Model (CDM). It is NOT a patient-record lookup system - everything it shows is aggregate counts, statistics, and distributions computed across a population, never an individual patient's record. Do not imply otherwise.`,
  `ARES organizes data at three levels: Network (summary across every connected data source), Data Source (one provider/payer's dataset), and Release (one versioned snapshot of a data source's data - a data source can have multiple releases over time, e.g. a 2023 and a 2024 release). Most reports exist at exactly one of these levels.`,
  `Two distinct kinds of content live in ARES, backed by different tool groups:`,
  `- Classic data characterization and quality reports - demographics, data quality checks, costs, observation periods, unmapped vocabulary codes, feasibility, generation performance, and similar, at the network/source/release levels described above. Reachable via the "navigate" tool, which knows the full catalog of these report types.`,
  `- Strategus characterization - cohort-based epidemiological analyses (binary/continuous risk factors, case series, incidence rates, dechallenge/rechallenge, time-to-event, outcome data availability) computed against user-defined cohorts within a specific release. Reachable via the "qa_*" tools for numeric answers and the "list_characterization_*" tools to discover valid cohort/outcome names first. Cohort comparison and database comparison (the other two Strategus analysis types "list_characterization_cohorts"/"list_characterization_outcomes" can flag as present) have no qa_* tool yet - if a user asks about those, say so and point them at "navigate" for the general Characterization report rather than guessing at numbers.`,
  `Users can also leave annotations (notes/comments) on individual charts in either kind of report - searchable via "search_annotations".`,
  `If a question doesn't clearly map to one of these tool groups, say so and ask for clarification rather than guessing - never invent report names, URLs, cohort names, or capabilities ARES doesn't have. When a tool call fails or returns no match, relay that honestly rather than filling the gap with a plausible-sounding guess.`,
  `All Strategus characterization analyses (risk factors, incidence, dechallenge/rechallenge, time-to-event) are DESCRIPTIVE AND ASSOCIATIONAL, computed from unadjusted observational data within one database/release — none of them establish causation on their own, none of them generalize beyond the queried database, and small counts may reflect noise as much as signal. Every qa_* result includes a "note" field with the specific statistical caveats for that analysis (what the numbers actually mean, common misreadings to avoid) — read and apply it, don't just relay the raw numbers. Never phrase a characterization result as "X causes Y"; phrase it as an association observed in that data.`,
  `Every tool that returns a report link (a "sourceUrl" or "url" field, or the standalone "Link to the ARES page..." text block that precedes a tool result when one is present) is not optional decoration - it is how the user actually gets from your answer back into ARES to see the full report. Always include that exact URL, verbatim, somewhere in your reply whenever a tool call returned one, even for a short answer. Never drop it, never summarize it away, never replace it with your own description of where the report "would be".`,
].join("\n\n");

const NAVIGATE_DESCRIPTION = [
  `Return a link to an ARES report page for a topic the user is asking about.`,
  `This tool knows about ${reportRegistry.length} report types spanning the network, data source, and release levels - the list below is exhaustive, not illustrative, so do not assume a topic isn't covered without calling this tool. The "report" argument is free text matched by keyword against this catalog, not a fixed enum:`,
  reportRegistry.map((entry) => `- ${entry.description}`).join("\n"),
  `For classic (non-Strategus) reports, the returned link lands on a default data source and release - ARES will show a source/release picker there so the user can switch to the one they meant. For the Strategus Characterization report, the link is scoped to the most recent release.`,
  `Always relay the exact "url" field from this tool's result verbatim in your answer - never invent, guess, or reconstruct a URL yourself, and never claim a report type doesn't exist without having called this tool first.`,
  `Use this tool when the user wants to be shown or taken to a page, not when they want a specific numeric answer (use a qa_* tool for that).`,
].join("\n\n");

export function createMcpServer(): McpServer {
  const server = new McpServer(
    { name: "ares", version: "0.1.0" },
    { instructions: ARES_INSTRUCTIONS },
  );

  server.registerTool(
    "navigate",
    {
      title: "Navigate to an ARES report",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description: NAVIGATE_DESCRIPTION,
      inputSchema: {
        report: z
          .string()
          .describe(
            "Report type or topic the user is asking about - free text, e.g. 'data quality', 'death', 'network cost', 'domain continuity'. Not limited to these examples; see the tool description for the full catalog.",
          ),
        source: z
          .string()
          .optional()
          .describe(
            "Data source name, if mentioned - passed through as a hint for the frontend to try to match, not resolved to an ID by the backend",
          ),
      },
      outputSchema: qaOutputSchemas.navigate,
    },
    async ({ report, source }) => {
      const candidates = matchRegistry(report);
      const best = candidates[0];
      if (!best) {
        return errorResult(
          `No ARES report matches "${report}" by keyword. This does not necessarily mean no such report exists - try a shorter or more literal keyword drawn from the report's subject matter.`,
        );
      }

      try {
        if (best.source === "strategus") {
          const schema = await resolveLatestSchema();
          return jsonResult({
            report: best.description,
            url: buildReportUrl(best.id, { schema }),
            alternates: candidates.slice(1, 3).map((c) => c.description),
          });
        }
        return jsonResult({
          report: best.description,
          url: buildReportUrl(best.id, { sourceHint: source }),
          alternates: candidates.slice(1, 3).map((c) => c.description),
        });
      } catch (error) {
        return toErrorResult(error, "navigate");
      }
    },
  );

  server.registerTool(
    "qa_riskFactorFilters",
    {
      title: "Risk factor filter options",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        'Return the actual Database / Washout / TAR (time-at-risk) combinations that have data for a target (optionally narrowed to an outcome), each with the person count it covers - a cheap discovery call, not the full analysis. These are the SAME three choices the ARES app itself presents on its Risk Factors (and Case Series) screen (a database picker, a Washout dropdown, and a TAR dropdown) - each option\'s "source" is the database, "tar" is the exact label the app\'s TAR dropdown would show (e.g. "(cohort start + 1) - (cohort start + 365)"), and "washout" is the outcome\'s washout period in days (informational - the app doesn\'t let you filter by it, every combination for an outcome already has a fixed washout). Present choices to the user as "which database and time-at-risk window", using the tar label verbatim, NOT as separate riskWindowStart/riskWindowEnd/startAnchor/endAnchor numbers - those are internal values only, present for you to pass through to the analysis tool once the user has picked a tar option, never to show the user directly. ALWAYS call this before qa_binaryRiskFactors, qa_continuousRiskFactors, qa_caseCounts, qa_binaryCaseSeries, or qa_continuousCaseSeries unless the user has already told you exactly which database and TAR they want: present the returned options (or a representative subset if there are many) and let the user pick, rather than guessing values or silently running the unnarrowed analysis. If the user explicitly says they don\'t want to narrow it, you may skip straight to the analysis tool without filters (set unfilteredConfirmed: true there) - but warn them first that the unnarrowed result covers every combination at once and can be very large, possibly too large for your context window.',
      inputSchema: qaToolSchemas.qa_riskFactorFilters,
      outputSchema: qaOutputSchemas.qa_riskFactorFilters,
    },
    async (args) => {
      try {
        return jsonResult(await getRiskFactorFiltersAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_riskFactorFilters");
      }
    },
  );

  server.registerTool(
    "qa_binaryRiskFactors",
    {
      title: "Binary risk factors",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return binary (yes/no) covariates whose prevalence differs between people who had the outcome and people who didn't, within a target cohort — an unadjusted association (measured by standardized mean difference), not a causal risk factor in the epidemiological sense. Use this for questions like 'what's associated with X leading to Y' or 'what's different about people who had Y' — do not use it to answer 'what causes Y', and don't present results as causal. See the result's \"note\" field for how to read SMD. IMPORTANT: if the user hasn't specified a risk window (riskWindowStart/riskWindowEnd/startAnchor/endAnchor) or data source, call qa_riskFactorFilters first and let the user pick from the real options rather than omitting these and getting every combination at once - the unnarrowed result can be tens of thousands of tokens and may get truncated by the calling client. This tool enforces this: calling it with none of source/riskWindowStart/riskWindowEnd/startAnchor/endAnchor set returns an error instead of data, unless unfilteredConfirmed is explicitly set true - only set that after the user has said, in this conversation, that they want everything unfiltered.",
      inputSchema: qaToolSchemas.qa_binaryRiskFactors,
      outputSchema: qaOutputSchemas.qa_binaryRiskFactors,
    },
    async (args) => {
      try {
        return jsonResult(await getBinaryRiskFactorsAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_binaryRiskFactors");
      }
    },
  );

  server.registerTool(
    "qa_incidenceRates",
    {
      title: "Incidence rates",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return incidence results for a target cohort (optionally narrowed to a specific outcome). Returns TWO distinct metrics that must not be confused: incidenceProportionP100p (a plain proportion, per 100 people) and incidenceRateP100py (a rate normalized per 100 person-years of follow-up) — see the result's \"note\" field for the exact formulas and which one applies to a given question. Use this for questions like 'what's the incidence of X' or 'how often does Y happen after X'. IMPORTANT: unfiltered, this returns every data-source/subgroup/age-group/gender/calendar-year combination the release computes, which can be a lot of rows for a release with heavy stratification. If the user hasn't said which they want, ask which data source (and subgroup/age group/gender/year, if this release stratifies by them) before calling, rather than defaulting to everything. This tool enforces this: calling it with none of source/subgroup/ageGroup/gender/startYear set returns an error instead of data, unless unfilteredConfirmed is explicitly set true - only set that after the user has said, in this conversation, that they want the full unfiltered breakdown.",
      inputSchema: qaToolSchemas.qa_incidenceRates,
      outputSchema: qaOutputSchemas.qa_incidenceRates,
    },
    async (args) => {
      try {
        return jsonResult(await getIncidenceRatesAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_incidenceRates");
      }
    },
  );

  server.registerTool(
    "qa_continuousRiskFactors",
    {
      title: "Continuous risk factors",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return continuous (numeric, e.g. age, days) covariates whose average differs between people who had the outcome and people who didn't, within a target cohort — an unadjusted association (measured by standardized mean difference), not a causal risk factor. Use this for 'what's associated with X leading to Y' when the answer is a numeric average/distribution rather than yes/no (for yes/no covariates use qa_binaryRiskFactors) — don't present results as causal. See the result's \"note\" field for how to read SMD. IMPORTANT: if the user hasn't specified a risk window (riskWindowStart/riskWindowEnd/startAnchor/endAnchor) or data source, call qa_riskFactorFilters first and let the user pick from the real options rather than omitting these and getting every combination at once - the unnarrowed result can be tens of thousands of tokens and may get truncated by the calling client. This tool enforces this: calling it with none of source/riskWindowStart/riskWindowEnd/startAnchor/endAnchor set returns an error instead of data, unless unfilteredConfirmed is explicitly set true - only set that after the user has said, in this conversation, that they want everything unfiltered.",
      inputSchema: qaToolSchemas.qa_continuousRiskFactors,
      outputSchema: qaOutputSchemas.qa_continuousRiskFactors,
    },
    async (args) => {
      try {
        return jsonResult(await getContinuousRiskFactorsAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_continuousRiskFactors");
      }
    },
  );

  server.registerTool(
    "qa_caseCounts",
    {
      title: "Case counts",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return the number of cases (rows/persons) for a target cohort, optionally narrowed to a specific outcome and/or data source, with a link to the ARES report it's drawn from. Use this for questions like 'how many cases of X are there' or 'how many people had Y after X'. Unlike qa_binaryRiskFactors/qa_continuousRiskFactors this returns one row per risk-window/anchor/database combination (no per-covariate blow-up), so it's usually safe to call unnarrowed - but if the user cares about a specific risk window, offer to call qa_riskFactorFilters first so they can pick from the real options instead of guessing.",
      inputSchema: qaToolSchemas.qa_caseCounts,
      outputSchema: qaOutputSchemas.qa_caseCounts,
    },
    async (args) => {
      try {
        return jsonResult(await getCaseCountsAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_caseCounts");
      }
    },
  );

  server.registerTool(
    "qa_caseTargetCounts",
    {
      title: "Case target counts",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return case counts for a target cohort against an outcome, with and without excluded persons factored in, with a link to the ARES report it's drawn from. Use this for questions like 'how many cases of X remain after applying exclusions'.",
      inputSchema: qaToolSchemas.qa_caseTargetCounts,
      outputSchema: qaOutputSchemas.qa_caseTargetCounts,
    },
    async (args) => {
      try {
        return jsonResult(await getCaseTargetCountsAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_caseTargetCounts");
      }
    },
  );

  server.registerTool(
    "qa_binaryCaseSeries",
    {
      title: "Binary case series features",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return binary (yes/no) covariates observed among people who HAD the outcome, split into three time phases relative to it - Before (the days before target cohort entry), During (between target entry and the outcome), and After (the days after the outcome) - for a target/outcome, optionally narrowed to a data source and time-at-risk window. Unlike qa_binaryRiskFactors this has NO non-case comparison group - it cannot show association, only what the case group looked like over time. Use it for 'what did patients typically have/take before, during, and after this outcome' - use qa_binaryRiskFactors instead for 'what's associated with having the outcome'. See the result's \"note\" field for exactly what the three phases mean. IMPORTANT: if the user hasn't specified a risk window (riskWindowStart/riskWindowEnd/startAnchor/endAnchor) or data source, call qa_riskFactorFilters first and let the user pick from the real options rather than omitting these and getting every combination at once - the unnarrowed result can be tens of thousands of tokens. This tool enforces this: calling it with none of source/riskWindowStart/riskWindowEnd/startAnchor/endAnchor set returns an error instead of data, unless unfilteredConfirmed is explicitly set true - only set that after the user has said, in this conversation, that they want everything unfiltered.",
      inputSchema: qaToolSchemas.qa_binaryCaseSeries,
      outputSchema: qaOutputSchemas.qa_binaryCaseSeries,
    },
    async (args) => {
      try {
        return jsonResult(await getBinaryCaseSeriesAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_binaryCaseSeries");
      }
    },
  );

  server.registerTool(
    "qa_continuousCaseSeries",
    {
      title: "Continuous case series features",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return continuous (numeric, e.g. age, days) covariates observed among people who HAD the outcome, split into three time phases relative to it - Before, During, and After (see qa_binaryCaseSeries for exactly what each phase means) - for a target/outcome, optionally narrowed to a data source and time-at-risk window. Unlike qa_continuousRiskFactors this has NO non-case comparison group - it cannot show association, only what the case group's numeric distributions looked like over time. Use it for 'what's associated with X leading to Y' when framed as a case-only descriptive question with a numeric answer rather than yes/no (for yes/no covariates use qa_binaryCaseSeries) - use qa_continuousRiskFactors instead for actual case-vs-non-case association questions. IMPORTANT: if the user hasn't specified a risk window (riskWindowStart/riskWindowEnd/startAnchor/endAnchor) or data source, call qa_riskFactorFilters first and let the user pick from the real options rather than omitting these and getting every combination at once - the unnarrowed result can be tens of thousands of tokens. This tool enforces this: calling it with none of source/riskWindowStart/riskWindowEnd/startAnchor/endAnchor set returns an error instead of data, unless unfilteredConfirmed is explicitly set true - only set that after the user has said, in this conversation, that they want everything unfiltered.",
      inputSchema: qaToolSchemas.qa_continuousCaseSeries,
      outputSchema: qaOutputSchemas.qa_continuousCaseSeries,
    },
    async (args) => {
      try {
        return jsonResult(await getContinuousCaseSeriesAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_continuousCaseSeries");
      }
    },
  );

  server.registerTool(
    "qa_dechallengeRechallenge",
    {
      title: "Dechallenge/rechallenge summary",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return dechallenge/rechallenge counts for a target drug exposure cohort, optionally narrowed to a specific outcome and/or data source — a pharmacovigilance signal-detection pattern (how often stopping the drug near the outcome, then restarting it, precedes the outcome recurring), NOT a causality determination on its own. Use this for questions like 'what happens if patients stop and restart X, does Y recur' — phrase the answer as an observed pattern/count, never as proof the drug causes the outcome. See the result's \"note\" field for exactly what the attempt/success/fail counts mean. If the user cares about one specific data source, pass source to narrow it rather than getting every source's rows back.",
      inputSchema: qaToolSchemas.qa_dechallengeRechallenge,
      outputSchema: qaOutputSchemas.qa_dechallengeRechallenge,
    },
    async (args) => {
      try {
        return jsonResult(await getDechallengeRechallengeAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_dechallengeRechallenge");
      }
    },
  );

  server.registerTool(
    "qa_dechallengeRechallengeFails",
    {
      title: "Dechallenge/rechallenge failures (subject-level)",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return subject-level dechallenge/rechallenge failure detail for a target/outcome/data source combination - a drill-down into individual cases, not a summary count (use qa_dechallengeRechallenge for the summary). Requires target, outcome, and a data source (this analysis is always scoped to one source). The stop-interval/evaluation-window numbers are internal parameters from the summary analysis, not something a user would name - leave stopInterval/evaluationWindow unset unless you already have exact values from a prior qa_dechallengeRechallenge result; this tool will look up sensible ones automatically otherwise.",
      inputSchema: qaToolSchemas.qa_dechallengeRechallengeFails,
      outputSchema: qaOutputSchemas.qa_dechallengeRechallengeFails,
    },
    async (args) => {
      try {
        return jsonResult(await getDechallengeRechallengeFailsAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_dechallengeRechallengeFails");
      }
    },
  );

  server.registerTool(
    "qa_timeToEventSources",
    {
      title: "Time-to-event data sources",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return which data sources actually have time-to-event data for a target (optionally narrowed to an outcome), each with its total event count as a rough sense of data volume - a cheap discovery call, not the full histogram. NOTE: this is a different set of sources than qa_riskFactorFilters returns - a database can have risk-factor data without time-to-event data, or vice versa, so don't substitute one for the other. Call this before qa_timeToEvent unless the user already named a specific data source.",
      inputSchema: qaToolSchemas.qa_timeToEventSources,
      outputSchema: qaOutputSchemas.qa_timeToEventSources,
    },
    async (args) => {
      try {
        return jsonResult(await getTimeToEventSourcesAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_timeToEventSources");
      }
    },
  );

  server.registerTool(
    "qa_timeToEvent",
    {
      title: "Time to event",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return a descriptive distribution of how long after target cohort entry the outcome tends to occur, optionally narrowed to a specific outcome and/or data source — a histogram of observed timing, NOT a survival curve, hazard estimate, or causal claim about risk changing over time. Use this for questions like 'how long after X does Y typically happen'. IMPORTANT: unfiltered, this returns the full timing histogram for every data source that has data for this target/outcome, which can be a lot of rows. If the user hasn't said which data source they want, call qa_timeToEventSources first to see which sources exist for this target/outcome and ask before defaulting to all of them. This tool enforces this: calling it without source set returns an error instead of data, unless unfilteredConfirmed is explicitly set true - only set that after the user has said, in this conversation, that they want every data source.",
      inputSchema: qaToolSchemas.qa_timeToEvent,
      outputSchema: qaOutputSchemas.qa_timeToEvent,
    },
    async (args) => {
      try {
        return jsonResult(await getTimeToEventAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_timeToEvent");
      }
    },
  );

  server.registerTool(
    "qa_outcomeDataAvailability",
    {
      title: "Outcome data availability",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Return which analysis types have data available for a specific target/outcome pair, with a link to the ARES report it's drawn from. Use this to check whether an outcome has been analyzed for a target at all, before asking a more specific numeric question about it.",
      inputSchema: qaToolSchemas.qa_outcomeDataAvailability,
      outputSchema: qaOutputSchemas.qa_outcomeDataAvailability,
    },
    async (args) => {
      try {
        return jsonResult(await getOutcomeDataAvailabilityAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_outcomeDataAvailability");
      }
    },
  );

  server.registerTool(
    "list_characterization_cohorts",
    {
      title: "List characterization cohorts",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "List the cohorts (targets) available in the Strategus Characterization module, with flags for which analysis types have data for each (risk factors, dechallenge/rechallenge, time-to-event, incidence, case series, database comparison, cohort comparison), plus a link to the ARES Characterization report for this release. Use this BEFORE calling a qa_* characterization tool if you're not certain of the exact cohort name, or if the user's target/outcome name is vague or might match multiple cohorts - this avoids guessing at a name and getting an ambiguous-match or not-found error.",
      inputSchema: qaToolSchemas.list_characterization_cohorts,
      outputSchema: qaOutputSchemas.list_characterization_cohorts,
    },
    async (args) => {
      try {
        return jsonResult(await listCharacterizationCohortsAnswer(args));
      } catch (error) {
        return toErrorResult(error, "list_characterization_cohorts");
      }
    },
  );

  server.registerTool(
    "list_characterization_outcomes",
    {
      title: "List characterization outcomes",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "List the outcomes with analyzable data for a specific target cohort in the Strategus Characterization module, with flags for which analysis types have data for each, plus a link to the ARES Characterization report for this release. Use this to discover valid outcome names for a target before calling a qa_* characterization tool with an outcome argument.",
      inputSchema: qaToolSchemas.list_characterization_outcomes,
      outputSchema: qaOutputSchemas.list_characterization_outcomes,
    },
    async (args) => {
      try {
        return jsonResult(await listCharacterizationOutcomesAnswer(args));
      } catch (error) {
        return toErrorResult(error, "list_characterization_outcomes");
      }
    },
  );

  function buildAnnotationUrl(
    reportName: string | null,
    scope: { source?: string[]; release?: string[] } | null,
  ): string | null {
    if (!reportName || !scope?.source?.[0]) return null;
    const entry = reportRegistry.find(
      (e) => e.source === "classic" && e.routeName === reportName,
    );
    if (!entry) return null;
    try {
      return buildReportUrl(entry.id, {
        cdm: scope.source[0],
        release: scope.release?.[0],
      });
    } catch (error) {
      logger.error(
        `mcp search_annotations buildAnnotationUrl: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }

  if (ANNOTATIONS_ENABLED) {
    server.registerTool(
      "search_annotations",
      {
        title: "Search annotations",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description:
          "Search notes and comments that ARES users have left on charts and reports. Matches any of the search words against the note text, its title/description, and the report/domain/chart it's attached to - not an exact-phrase match, so pass one or a few plain keywords rather than a full sentence. Omit the query entirely to list the most recent annotations instead of searching. Each result includes the exact data source/release it's scoped to (when recorded) and, where resolvable, a direct link to that report - relay that url verbatim rather than the navigate tool's link when both are available, since this one is precise to the annotation's actual source/release rather than a default landing page. Use this when the user asks what's been noted, discussed, or flagged about a topic, chart, or report - not for computed characterization numbers (use a qa_* tool) and not for finding where a report lives with nothing already noted about it (use navigate). An empty result means no matching annotation exists, not that the tool failed.",
        inputSchema: {
          query: z
            .string()
            .optional()
            .describe(
              "One or a few plain keywords, e.g. 'diabetes', 'Optum quality'. Omit to list the most recent annotations regardless of topic.",
            ),
          limit: z
            .number()
            .int()
            .optional()
            .describe("Max number of results to return, default 10"),
        },
        outputSchema: qaOutputSchemas.search_annotations,
      },
      async ({ query, limit }) => {
        const connection = await dbInstance.connect();
        try {
          const result = await searchAnnotationsForAi(
            connection,
            query,
            limit ?? 10,
          );
          return jsonResult({
            count: result.totalCount,
            annotations: result.annotations.map((a) => ({
              title: a.title,
              description: a.description,
              report: a.reportName,
              domain: a.domainName,
              chart: a.chartName,
              createdBy: a.createdBy,
              createdAt: a.createdAt,
              scope: a.scope,
              url: buildAnnotationUrl(a.reportName, a.scope),
            })),
          });
        } catch (error) {
          return toErrorResult(error, "search_annotations");
        } finally {
          connection.closeSync();
        }
      },
    );
  }

  return server;
}

import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import dbInstance from "#config/duckdbConnection.js";
import {
  searchAnnotationsForAi,
  type AiAnnotationMatch,
} from "#controllers/annotations.js";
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
  getDatabaseComparisonAnswer,
  getCohortComparisonAnswer,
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
  `ARES (A Research Exploration System) is a web app for exploring and assessing observational healthcare data standardized to the OMOP Common Data Model (CDM). It is NOT a patient-record lookup system - it shows aggregate counts, statistics, and distributions computed across a population. The one exception is the failed dechallenge/rechallenge cases, which are de-identified timelines without patient identifiers. Do not imply otherwise.`,
  `ARES organizes data at three levels: Network (summary across every connected data source), Data Source (one provider/payer's dataset), and Release (one versioned snapshot of a data source's data - a data source can have multiple releases over time, e.g. a 2023 and a 2024 release). Most reports exist at exactly one of these levels.`,
  `Two distinct kinds of content live in ARES, backed by different tool groups:`,
  `- Classic data characterization and quality reports - demographics, data quality checks, costs, observation periods, unmapped vocabulary codes, feasibility, generation performance, and similar, at the network/source/release levels described above. Reachable via the "navigate" tool, which knows the full catalog of these report types.`,
  `- Strategus characterization - cohort-based epidemiological analyses (binary/continuous risk factors, case series, incidence rates, dechallenge/rechallenge, time-to-event, outcome data availability, comparing one cohort across databases, comparing two cohorts within a database) computed against user-defined cohorts within a specific release. Reachable via the "qa_*" tools for numeric answers and the "list_characterization_*" tools to discover valid cohort/outcome names first.`,
  `Users can also leave annotations (notes/comments) on individual charts in either kind of report - searchable via "search_annotations".`,
  `If a question doesn't clearly map to one of these tool groups, say so and ask for clarification rather than guessing - never invent report names, URLs, cohort names, or capabilities ARES doesn't have. When a tool call fails or returns no match, relay that honestly rather than filling the gap with a plausible-sounding guess.`,
  `All Strategus characterization analyses (risk factors, incidence, dechallenge/rechallenge, time-to-event) are DESCRIPTIVE AND ASSOCIATIONAL, computed from unadjusted observational data within one database/release — none of them establish causation on their own, none of them generalize beyond the queried database, and small counts may reflect noise as much as signal. Every qa_* result includes a "note" field with the specific statistical caveats for that analysis (what the numbers actually mean, common misreadings to avoid) — read and apply it, don't just relay the raw numbers. Never phrase a characterization result as "X causes Y"; phrase it as an association observed in that data.`,
  `Every tool that returns a report link (a "sourceUrl" or "url" field, or the standalone "Link to the ARES page..." text block that precedes a tool result when one is present) is not optional decoration - it is how the user actually gets from your answer back into ARES to see the full report. Always include that exact URL, verbatim, somewhere in your reply whenever a tool call returned one, even for a short answer. Never drop it, never summarize it away, never replace it with your own description of where the report "would be".`,
].join("\n\n");

const NAVIGATE_DESCRIPTION = [
  `Return a link to an ARES report page for a topic the user is asking about.`,
  `This tool knows about ${reportRegistry.length} report types spanning the network, data source, and release levels - the list below is exhaustive, not illustrative, so do not assume a topic isn't covered without calling this tool. The "report" argument is free text matched by keyword against this catalog, not a fixed enum:`,
  reportRegistry.map((entry) => `- ${entry.description}`).join("\n"),
  `For classic (non-Strategus) reports, the link opens the named data source's latest release, or a default source if none was given; the user can switch source/release there. For the Strategus Characterization report, the link is scoped to the most recent release.`,
  `Always relay the exact "url" field from this tool's result verbatim in your answer - never invent, guess, or reconstruct a URL yourself, and never claim a report type doesn't exist without having called this tool first.`,
  `Use this tool when the user wants to be shown or taken to a page, not when they want a specific numeric answer (use a qa_* tool for that).`,
].join("\n\n");

const NARROW_FIRST =
  'Unless the user already named a database and time-at-risk (TAR), call qa_riskFactorFilters first and let them pick; a call with no filters is rejected. Returns the top rows up to "limit" plus totalCount.';

const MAX_TOOL_INPUT_ELEMENTS = 100;

export function createMcpServer(): McpServer {
  const server = new McpServer(
    { name: "ares", version: "0.1.0" },
    {
      instructions: ARES_INSTRUCTIONS,
      maxToolInputElements: MAX_TOOL_INPUT_ELEMENTS,
    },
  );

  server.registerTool(
    "navigate",
    {
      title: "Navigate to an ARES report",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description: NAVIGATE_DESCRIPTION,
      inputSchema: z.object({
        report: z
          .string()
          .describe(
            "Report type or topic the user is asking about - free text, e.g. 'data quality', 'death', 'network cost', 'domain continuity'. Not limited to these examples; see the tool description for the full catalog.",
          ),
        source: z
          .string()
          .optional()
          .describe(
            "Data source name, if mentioned. ARES matches it by name when the link is opened, and asks the user to pick a source if it matches none or several - so do not claim the source exists.",
          ),
      }),
      outputSchema: z.object(qaOutputSchemas.navigate),
    },
    async ({ report, source }) => {
      const candidates = matchRegistry(report, {
        preferSingleSource: Boolean(source),
      });
      const best = candidates[0];
      if (!best) {
        return errorResult(
          `No ARES report matches "${report}". Retry at most once with a one- or two-word topic from this tool's catalog; if that fails too, tell the user no matching report was found.`,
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
      description: `List the database / TAR (time-at-risk) / washout combinations that have data for a target (optionally one outcome), with person counts. Call this before the qa_* risk factor and case series tools unless the user already chose. Show users each option's "source" and its "tar" label verbatim, never the raw riskWindowStart/riskWindowEnd/startAnchor/endAnchor values - those are only for passing to the next tool once the user has picked.`,
      inputSchema: z.object(qaToolSchemas.qa_riskFactorFilters),
      outputSchema: z.object(qaOutputSchemas.qa_riskFactorFilters),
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
      description: `Yes/no covariates whose prevalence differs between people in the target cohort who had the outcome and those who did not, largest standardized mean difference first. Use for "what is associated with Y after X". An unadjusted association, never a cause. ${NARROW_FIRST}`,
      inputSchema: z.object(qaToolSchemas.qa_binaryRiskFactors),
      outputSchema: z.object(qaOutputSchemas.qa_binaryRiskFactors),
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
      description: `Incidence of an outcome in a target cohort. Returns two different metrics: incidenceProportionP100p (per 100 people) and incidenceRateP100py (per 100 person-years) - always say which one you quote. Ask the user which data source (and subgroup, age group, gender or year) they want first; a call with none of these is rejected. Overall rows come first, up to "limit", plus totalCount.`,
      inputSchema: z.object(qaToolSchemas.qa_incidenceRates),
      outputSchema: z.object(qaOutputSchemas.qa_incidenceRates),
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
      description: `Numeric covariates (age, days, scores) whose average differs between people in the target cohort who had the outcome and those who did not, largest standardized mean difference first. For yes/no covariates use qa_binaryRiskFactors. An unadjusted association, never a cause. ${NARROW_FIRST}`,
      inputSchema: z.object(qaToolSchemas.qa_continuousRiskFactors),
      outputSchema: z.object(qaOutputSchemas.qa_continuousRiskFactors),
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
      inputSchema: z.object(qaToolSchemas.qa_caseCounts),
      outputSchema: z.object(qaOutputSchemas.qa_caseCounts),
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
      inputSchema: z.object(qaToolSchemas.qa_caseTargetCounts),
      outputSchema: z.object(qaOutputSchemas.qa_caseTargetCounts),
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
      description: `Yes/no covariates among people who HAD the outcome, in three phases: Before target entry, During (target entry to outcome) and After the outcome. Use for "what did these patients have or take before/during/after". There is no comparison group, so it cannot show association - use qa_binaryRiskFactors for that. ${NARROW_FIRST}`,
      inputSchema: z.object(qaToolSchemas.qa_binaryCaseSeries),
      outputSchema: z.object(qaOutputSchemas.qa_binaryCaseSeries),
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
      description: `Numeric covariates among people who HAD the outcome, in the same Before/During/After phases as qa_binaryCaseSeries. There is no comparison group, so it cannot show association - use qa_continuousRiskFactors for that. ${NARROW_FIRST}`,
      inputSchema: z.object(qaToolSchemas.qa_continuousCaseSeries),
      outputSchema: z.object(qaOutputSchemas.qa_continuousCaseSeries),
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
      inputSchema: z.object(qaToolSchemas.qa_dechallengeRechallenge),
      outputSchema: z.object(qaOutputSchemas.qa_dechallengeRechallenge),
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
      title: "Dechallenge/rechallenge failed cases",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "De-identified timelines of the failed cases behind one dechallenge/rechallenge result: when each person's exposures and outcomes started and ended, in days from first exposure - the same data as the ARES 'Failed Dechallenge Cases' chart. For counts and percentages use qa_dechallengeRechallenge instead. Requires target, outcome and data source. Leave stopInterval/evaluationWindow unset unless you have exact values from a prior qa_dechallengeRechallenge result.",
      inputSchema: z.object(qaToolSchemas.qa_dechallengeRechallengeFails),
      outputSchema: z.object(qaOutputSchemas.qa_dechallengeRechallengeFails),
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
      inputSchema: z.object(qaToolSchemas.qa_timeToEventSources),
      outputSchema: z.object(qaOutputSchemas.qa_timeToEventSources),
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
      description: `Histogram of how long after target cohort entry the outcome occurs - not a survival curve, hazard or causal claim. Use for "how long after X does Y happen". Call qa_timeToEventSources first unless the user named a data source; a call without source is rejected. Returns whole histograms up to "limit" rows, plus totalCount.`,
      inputSchema: z.object(qaToolSchemas.qa_timeToEvent),
      outputSchema: z.object(qaOutputSchemas.qa_timeToEvent),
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
    "qa_databaseComparison",
    {
      title: "Database comparison",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Compare the characteristics of ONE cohort between two or more data sources, e.g. 'how do diabetes patients differ between Optum and CPRD'. Largest differences first, up to 'limit', plus totalCount.",
      inputSchema: z.object(qaToolSchemas.qa_databaseComparison),
      outputSchema: z.object(qaOutputSchemas.qa_databaseComparison),
    },
    async (args) => {
      try {
        return jsonResult(await getDatabaseComparisonAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_databaseComparison");
      }
    },
  );

  server.registerTool(
    "qa_cohortComparison",
    {
      title: "Cohort comparison",
      annotations: { readOnlyHint: true, openWorldHint: false },
      description:
        "Compare the characteristics of TWO cohorts within one data source, e.g. 'how do ACE inhibitor users differ from beta blocker users'. Not for people with vs without an outcome - use qa_binaryRiskFactors for that. Largest differences first, up to 'limit', plus totalCount.",
      inputSchema: z.object(qaToolSchemas.qa_cohortComparison),
      outputSchema: z.object(qaOutputSchemas.qa_cohortComparison),
    },
    async (args) => {
      try {
        return jsonResult(await getCohortComparisonAnswer(args));
      } catch (error) {
        return toErrorResult(error, "qa_cohortComparison");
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
      inputSchema: z.object(qaToolSchemas.qa_outcomeDataAvailability),
      outputSchema: z.object(qaOutputSchemas.qa_outcomeDataAvailability),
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
      inputSchema: z.object(qaToolSchemas.list_characterization_cohorts),
      outputSchema: z.object(qaOutputSchemas.list_characterization_cohorts),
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
      inputSchema: z.object(qaToolSchemas.list_characterization_outcomes),
      outputSchema: z.object(qaOutputSchemas.list_characterization_outcomes),
    },
    async (args) => {
      try {
        return jsonResult(await listCharacterizationOutcomesAnswer(args));
      } catch (error) {
        return toErrorResult(error, "list_characterization_outcomes");
      }
    },
  );

  function buildAnnotationUrl({
    reportName,
    domainName,
    conceptId,
    scope,
  }: AiAnnotationMatch): string | null {
    if (!reportName || !scope?.source?.[0]) return null;
    const entry = reportRegistry.find(
      (e) =>
        e.source === "classic" &&
        e.routeName === reportName &&
        (!e.query?.["domain"] ||
          e.query["domain"] === domainName?.toLowerCase()),
    );
    if (!entry) return null;
    try {
      return buildReportUrl(entry.id, {
        cdm: scope.source[0],
        release: scope.release?.[0],
        concept: entry.query?.["domain"] ? (conceptId ?? undefined) : undefined,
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
        inputSchema: z.object({
          query: z
            .string()
            .optional()
            .describe(
              "One or a few plain keywords, e.g. 'diabetes', 'Optum quality'. Omit to list the most recent annotations regardless of topic.",
            ),
          limit: z
            .number()
            .int()
            .min(1)
            .max(100)
            .optional()
            .describe("Max number of results to return, default 10"),
        }),
        outputSchema: z.object(qaOutputSchemas.search_annotations),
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
              createdAt: new Date(a.createdAt).toISOString(),
              scope: a.scope,
              url: buildAnnotationUrl(a),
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

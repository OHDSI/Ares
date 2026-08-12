import { getAdapter } from "./adapters/registry.js";
import { withStep } from "#services/jobs/jobContext.js";
import { getCaseCounts } from "./riskFactors.js";
import type {
  CaseSeriesOptions,
  BinaryCaseSeriesResult,
  CaseCountResult,
} from "#types/index.js";

export async function getBinaryCaseSeries(
  options: CaseSeriesOptions,
): Promise<BinaryCaseSeriesResult[]> {
  return (await getAdapter(options.schema)).getBinaryCaseSeries(options);
}

export async function getContinuousCaseSeries(
  options: CaseSeriesOptions,
): Promise<Record<string, unknown>[]> {
  return (await getAdapter(options.schema)).getContinuousCaseSeries(options);
}

export interface CaseSeriesScreenOptions {
  schema: string;
  targetId: number;
  outcomeId: number;
  databaseId?: string | null;
  riskWindowStart?: number | null;
  riskWindowEnd?: number | null;
  startAnchor?: string | null;
  endAnchor?: string | null;
}

export interface CaseSeriesScreenResult {
  binaryCaseSeries: BinaryCaseSeriesResult[];
  continuousCaseSeries: Record<string, unknown>[];
  caseCounts: CaseCountResult[];
}

export async function getCaseSeriesScreen({
  schema,
  targetId,
  outcomeId,
  databaseId = null,
  riskWindowStart = null,
  riskWindowEnd = null,
  startAnchor = null,
  endAnchor = null,
}: CaseSeriesScreenOptions): Promise<CaseSeriesScreenResult> {
  const databaseIds = databaseId ? [databaseId] : null;
  const caseSeriesOptions: CaseSeriesOptions = {
    schema,
    targetId,
    outcomeId,
    databaseIds,
    riskWindowStart,
    riskWindowEnd,
    startAnchor,
    endAnchor,
  };

  const [binaryCaseSeries, continuousCaseSeries, caseCounts] =
    await Promise.all([
      withStep("Fetching binary case series", () =>
        getBinaryCaseSeries(caseSeriesOptions),
      ),
      withStep("Fetching continuous case series", () =>
        getContinuousCaseSeries(caseSeriesOptions),
      ),
      withStep("Fetching case counts", () =>
        getCaseCounts({
          schema,
          targetIds: [targetId],
          outcomeIds: [outcomeId],
          databaseIds,
          riskWindowStart: riskWindowStart != null ? [riskWindowStart] : null,
          riskWindowEnd: riskWindowEnd != null ? [riskWindowEnd] : null,
          startAnchor: startAnchor ? [startAnchor] : null,
          endAnchor: endAnchor ? [endAnchor] : null,
        }),
      ),
    ]);

  return { binaryCaseSeries, continuousCaseSeries, caseCounts };
}

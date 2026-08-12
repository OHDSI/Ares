import { getAdapter } from "./adapters/registry.js";
import { withStep } from "#services/jobs/jobContext.js";
import type {
  CaseCountOptions,
  CaseTargetCountOptions,
  RiskFactorOptions,
  CaseCountResult,
  CaseTargetCountResult,
  BinaryRiskFactorResult,
  ContinuousRiskFactorResult,
} from "#types/index.js";

export async function getCaseCounts(
  options: CaseCountOptions,
): Promise<CaseCountResult[]> {
  return (await getAdapter(options.schema)).getCaseCounts(options);
}

export async function getCaseTargetCounts(
  options: CaseTargetCountOptions,
): Promise<CaseTargetCountResult[]> {
  return (await getAdapter(options.schema)).getCaseTargetCounts(options);
}

export async function getBinaryRiskFactors(
  options: RiskFactorOptions,
): Promise<BinaryRiskFactorResult[] | null> {
  return (await getAdapter(options.schema)).getBinaryRiskFactors(options);
}

export async function getContinuousRiskFactors(
  options: RiskFactorOptions,
): Promise<ContinuousRiskFactorResult[] | null> {
  return (await getAdapter(options.schema)).getContinuousRiskFactors(options);
}

export interface RiskFactorsScreenOptions {
  schema: string;
  targetId: number;
  outcomeId: number;
  databaseIds?: string[] | null;
  riskWindowStart?: number | null;
  riskWindowEnd?: number | null;
  startAnchor?: string | null;
  endAnchor?: string | null;
}

export interface RiskFactorsScreenResult {
  caseCounts: CaseCountResult[];
  targetCounts: CaseTargetCountResult[];
  binaryRiskFactors: BinaryRiskFactorResult[] | null;
  continuousRiskFactors: ContinuousRiskFactorResult[] | null;
}

export async function getRiskFactorsScreen({
  schema,
  targetId,
  outcomeId,
  databaseIds = null,
  riskWindowStart = null,
  riskWindowEnd = null,
  startAnchor = null,
  endAnchor = null,
}: RiskFactorsScreenOptions): Promise<RiskFactorsScreenResult> {
  const [caseCounts, targetCounts, binaryRiskFactors, continuousRiskFactors] =
    await Promise.all([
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
      withStep("Fetching target counts", () =>
        getCaseTargetCounts({
          schema,
          targetIds: [targetId],
          outcomeIds: [outcomeId],
          databaseIds,
        }),
      ),
      withStep("Fetching binary risk factors", () =>
        getBinaryRiskFactors({
          schema,
          targetId,
          outcomeId,
          databaseIds,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
      ),
      withStep("Fetching continuous risk factors", () =>
        getContinuousRiskFactors({
          schema,
          targetId,
          outcomeId,
          databaseIds,
          riskWindowStart,
          riskWindowEnd,
          startAnchor,
          endAnchor,
        }),
      ),
    ]);

  return { caseCounts, targetCounts, binaryRiskFactors, continuousRiskFactors };
}

import { getAdapter } from "./adapters/registry.js";
import { withStep } from "#services/jobs/jobContext.js";
import { getCohortUniquePeople } from "../cohorts.js";
import type {
  DechallengeOptions,
  DechallengeFailOptions,
  DeChallengeRechallengeResult,
  DeChallengeFailRow,
} from "#types/index.js";

export async function getDechallengeRechallenge(
  options: DechallengeOptions,
): Promise<DeChallengeRechallengeResult[]> {
  return (await getAdapter(options.schema)).getDechallengeRechallenge(options);
}

export async function getDechallengeRechallengeFails(
  options: DechallengeFailOptions,
): Promise<DeChallengeFailRow[]> {
  return (await getAdapter(options.schema)).getDechallengeRechallengeFails(
    options,
  );
}

export interface DechallengeRechallengeScreenOptions {
  schema: string;
  targetId: number;
  outcomeId: number;
}

export interface DechallengeRechallengeScreenResult {
  data: DeChallengeRechallengeResult[];
  targetUnique: boolean;
  outcomeUnique: boolean;
}

function isUnique(rows: Record<string, unknown>[]): boolean {
  return (
    rows.length > 0 &&
    rows.every((r) => r["cohortEntries"] === r["cohortSubjects"])
  );
}

export async function getDechallengeRechallengeScreen({
  schema,
  targetId,
  outcomeId,
}: DechallengeRechallengeScreenOptions): Promise<DechallengeRechallengeScreenResult> {
  const [data, targetRows, outcomeRows] = await Promise.all([
    withStep("Fetching dechallenge/rechallenge data", () =>
      getDechallengeRechallenge({
        schema,
        targetIds: [targetId],
        outcomeIds: [outcomeId],
      }),
    ),
    withStep("Fetching target uniqueness", () =>
      getCohortUniquePeople({ schema, cohortId: targetId }),
    ),
    withStep("Fetching outcome uniqueness", () =>
      getCohortUniquePeople({ schema, cohortId: outcomeId }),
    ),
  ]);

  return {
    data,
    targetUnique: isUnique(targetRows),
    outcomeUnique: isUnique(outcomeRows),
  };
}

import { getAdapter } from "./adapters/registry.js";
import { withStep } from "#services/jobs/jobContext.js";
import type {
  CharacterizationCohortOptions,
  CharacterizationCohortBinaryResult,
  CharacterizationCohortContinuousResult,
} from "#types/index.js";

export async function getCharacterizationCohortBinary(
  options: CharacterizationCohortOptions,
): Promise<CharacterizationCohortBinaryResult> {
  return (await getAdapter(options.schema)).getCharacterizationCohortBinary(
    options,
  );
}

export async function getCharacterizationCohortContinuous(
  options: CharacterizationCohortOptions,
): Promise<CharacterizationCohortContinuousResult> {
  return (await getAdapter(options.schema)).getCharacterizationCohortContinuous(
    options,
  );
}

export interface CohortComparisonScreenOptions extends CharacterizationCohortOptions {
  minCovRefLength?: number;
}

export interface CohortComparisonScreenResult {
  binary: CharacterizationCohortBinaryResult;
  continuous: CharacterizationCohortContinuousResult | null;
}

export async function getCohortComparisonScreen({
  minCovRefLength = 1,
  ...options
}: CohortComparisonScreenOptions): Promise<CohortComparisonScreenResult> {
  const binary = await withStep("Fetching binary data", () =>
    getCharacterizationCohortBinary(options),
  );

  if (!binary.covRef || binary.covRef.length < minCovRefLength) {
    return { binary, continuous: null };
  }

  const continuous = await withStep("Fetching continuous data", () =>
    getCharacterizationCohortContinuous(options),
  );

  return { binary, continuous };
}

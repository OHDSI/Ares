import type {
  BinaryCovariate,
  ContinuousCovariate,
  CovariateRef,
} from "#types/index.js";

export type CovariateType = "binary" | "continuous";

type Figure = number | string | null;

export interface ComparisonValue {
  group: string;
  [figure: string]: Figure;
}

export interface ComparisonRow {
  covariateId: number;
  covariateName: string;
  SMD: number | null;
  absSMD: number | null;
  values: ComparisonValue[];
}

interface ComparisonGroup {
  id: number;
  group: string;
  persons: number | null;
}

const CONTINUOUS_FIGURES = {
  mean: "averageValue",
  standardDeviation: "standardDeviation",
  median: "medianValue",
  min: "minValue",
  max: "maxValue",
  p10: "p10Value",
  p25: "p25Value",
  p75: "p75Value",
  p90: "p90Value",
} as const;

const toFiniteOrNull = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

function toBinaryValue(
  row: BinaryCovariate,
  { id, group, persons }: ComparisonGroup,
  minThreshold: number,
): ComparisonValue {
  const proportion = toFiniteOrNull(row[`averageValue_${id}`]);
  const count = toFiniteOrNull(row[`sumValue_${id}`]);
  if (proportion !== null && proportion < 0) {
    if (proportion === -minThreshold) {
      return {
        group,
        count:
          persons === null
            ? "below threshold"
            : `< ${Math.ceil(minThreshold * persons)}`,
        proportion: `< ${minThreshold}`,
      };
    }
    return {
      group,
      count: count ? `< ${Math.abs(count)}` : "suppressed",
      proportion: "suppressed",
    };
  }
  return { group, count, proportion };
}

function toContinuousValue(
  row: ContinuousCovariate,
  { id, group }: ComparisonGroup,
): ComparisonValue {
  const count = toFiniteOrNull(row[`countValue_${id}`]);
  const hasData = count !== null && count > 0;
  const value: ComparisonValue = { group, count: hasData ? count : null };
  for (const [figure, field] of Object.entries(CONTINUOUS_FIGURES)) {
    value[figure] = hasData ? toFiniteOrNull(row[`${field}_${id}`]) : null;
  }
  return value;
}

function calculateSmd(
  row: BinaryCovariate | ContinuousCovariate,
  groups: ComparisonGroup[],
  covariateType: CovariateType,
  values: ComparisonValue[],
): number | null {
  if (groups.length !== 2 || values.some((v) => v["count"] === null)) {
    return null;
  }
  const [first, second] = groups.map(({ id }) => {
    const average = Number(row[`averageValue_${id}`]);
    if (covariateType === "continuous") {
      return {
        mean: average,
        variance: Number(row[`standardDeviation_${id}`]) ** 2,
      };
    }
    const proportion = Math.abs(average);
    return { mean: proportion, variance: proportion * (1 - proportion) };
  });
  const difference = first!.mean - second!.mean;
  if (difference === 0) return 0;
  return toFiniteOrNull(
    difference / Math.sqrt((first!.variance + second!.variance) / 2),
  );
}

export function toComparisonRows(
  rows: (BinaryCovariate | ContinuousCovariate)[],
  covRef: CovariateRef[],
  {
    covariateType,
    minThreshold,
    getGroupName,
  }: {
    covariateType: CovariateType;
    minThreshold: number;
    getGroupName: (ref: CovariateRef) => string;
  },
): ComparisonRow[] {
  const groups = covRef.map((ref) => ({
    id: ref.id,
    group: getGroupName(ref),
    persons: ref.n ?? null,
  }));

  return rows.map((row) => {
    const values = groups.map((group) =>
      covariateType === "binary"
        ? toBinaryValue(row, group, minThreshold)
        : toContinuousValue(row as ContinuousCovariate, group),
    );
    const smd = calculateSmd(row, groups, covariateType, values);
    return {
      covariateId: row.covariateId,
      covariateName: row.covariateName,
      SMD: smd,
      absSMD: smd === null ? null : Math.abs(smd),
      values,
    };
  });
}

export function rankComparisonRow(row: ComparisonRow): number {
  if (row.absSMD !== null) return row.absSMD;
  const numbers = (figure: string) =>
    row.values
      .map((v) => v[figure])
      .filter((v): v is number => typeof v === "number");
  const spread = (values: number[]) =>
    values.length > 1 ? Math.max(...values) - Math.min(...values) : 0;

  const proportions = row.values.some((v) => "proportion" in v)
    ? row.values.map((v) =>
        typeof v["proportion"] === "number" ? v["proportion"] : 0,
      )
    : null;
  if (proportions) return spread(proportions);
  const largestDeviation = Math.max(0, ...numbers("standardDeviation"));
  return largestDeviation === 0
    ? 0
    : spread(numbers("mean")) / largestDeviation;
}

const SUPPRESSED = "suppressed";
const NOT_AVAILABLE = "not available";

const SUPPRESSED_NOTE =
  'SMALL COUNTS ARE HIDDEN: a value such as "< 5" means the true count is below 5 and was withheld for privacy, and "suppressed" marks a percentage or rate based on such a count. Report them exactly like that - never as zero, a negative number or an estimate - and do not add them up. Other figures in the same row (such as SMD) are unreliable.';
const NOT_AVAILABLE_NOTE =
  '"not available" marks a figure this release cannot provide because its case and target counts contradict each other. Say it is unavailable, and treat SMD in the same row as unreliable.';

export interface SuppressibleFields {
  counts?: string[];
  ratios?: string[];
  calculated?: string[];
}

export function maskSuppressed<T extends object>(
  rows: T[],
  { counts = [], ratios = [], calculated = [] }: SuppressibleFields,
): { rows: Record<string, unknown>[]; note: string } {
  let suppressed = false;
  let notAvailable = false;

  const masked = rows.map((source) => {
    const row = { ...source } as Record<string, unknown>;
    const isNegative = (field: string) =>
      typeof row[field] === "number" && (row[field] as number) < 0;

    for (const field of counts.filter(isNegative)) {
      row[field] = `< ${Math.abs(row[field] as number)}`;
      suppressed = true;
    }
    for (const field of ratios.filter(isNegative)) {
      row[field] = SUPPRESSED;
      suppressed = true;
    }
    for (const field of calculated.filter(isNegative)) {
      row[field] = NOT_AVAILABLE;
      notAvailable = true;
    }
    return row;
  });

  return {
    rows: masked,
    note: [
      ...(suppressed ? [SUPPRESSED_NOTE] : []),
      ...(notAvailable ? [NOT_AVAILABLE_NOTE] : []),
    ].join(" "),
  };
}

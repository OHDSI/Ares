import type { Source } from "@/processes/exploreReports/model/interfaces/files/SourceIndex";

export function matchSources(sources: Source[], query: string): Source[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const labels = (source: Source) =>
    [
      source.cdm_source_key,
      source.cdm_source_abbreviation,
      source.cdm_source_name,
    ].map((label) => String(label ?? "").toLowerCase());

  const exact = sources.filter((s) => labels(s).includes(needle));
  if (exact.length > 0) return exact;
  return sources.filter((s) =>
    labels(s).some((label) => label.includes(needle)),
  );
}

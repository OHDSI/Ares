import { useStore } from "vuex";
import type {
  Source,
  SourceRelease,
} from "@/processes/exploreReports/model/interfaces/files/SourceIndex";

function resolveDefaultSourceKey(
  settings: { defaultSources?: Record<string, string[]> },
  sources: Source[],
): string | undefined {
  return Object.keys(settings.defaultSources ?? {}).find((key) =>
    sources.some((s: Source) => s.cdm_source_key === key),
  );
}

export function useDefaultSource() {
  const store = useStore();

  function getDefaultSource(): { cdm: string } | null {
    const settings = store.getters.getSettings;
    const sources: Source[] = store.getters.getSources;
    if (!settings || !sources?.length) return null;

    const selectedSource: Source | null = store.getters.getSelectedSource;
    const defaultSourceKey = resolveDefaultSourceKey(settings, sources);
    const defaultSource: Source | undefined = sources.find(
      (s: Source) => s.cdm_source_key === defaultSourceKey,
    );
    const fallbackSource: Source = selectedSource ?? sources[0];

    return { cdm: (defaultSource ?? fallbackSource).cdm_source_key };
  }

  function getDefaultSourceRelease(): {
    cdm: string;
    release: string;
  } | null {
    const settings = store.getters.getSettings;
    const sources: Source[] = store.getters.getSources;
    if (!settings || !sources?.length) return null;

    const selectedSource: Source | null = store.getters.getSelectedSource;
    const selectedRelease: SourceRelease | null =
      store.getters.getSelectedRelease;

    const defaultSourceKey = resolveDefaultSourceKey(settings, sources);
    const defaultSource: Source | undefined = sources.find(
      (s: Source) => s.cdm_source_key === defaultSourceKey,
    );
    const fallbackSource: Source = selectedSource ?? sources[0];

    if (defaultSource && !selectedRelease) {
      const release =
        defaultSource.releases.find((r) =>
          settings.defaultSources[defaultSource.cdm_source_key].includes(
            r.release_id,
          ),
        ) ?? defaultSource.releases[0];
      if (!release) return null;
      return { cdm: defaultSource.cdm_source_key, release: release.release_id };
    }

    const fallbackRelease = fallbackSource.releases[0];
    if (!fallbackRelease) return null;
    return {
      cdm: fallbackSource.cdm_source_key,
      release: fallbackRelease.release_id,
    };
  }

  return { getDefaultSource, getDefaultSourceRelease };
}

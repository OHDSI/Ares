<template>
  <div class="flex flex-col justify-center items-center h-[50vh]">
    <div v-if="unresolvedSource" class="flex flex-col gap-3 items-center">
      <p>
        "{{ unresolvedSource }}" doesn't match exactly one data source. Pick the
        one you meant:
      </p>
      <ul class="flex flex-col gap-1 items-center">
        <li v-for="source in sourceChoices" :key="source.cdm_source_key">
          <router-link
            class="underline"
            replace
            :to="reportLocation(source, undefined)"
          >
            {{ source.cdm_source_name }}
          </router-link>
        </li>
      </ul>
    </div>
    <div v-else-if="failed" class="flex flex-col gap-3 items-center">
      <p>This report could not be opened. It may not exist or have no data.</p>
      <router-link class="underline" replace :to="{ name: 'home' }">
        Go to the home page
      </router-link>
    </div>
    <BlackHoleLoader
      v-else
      :escalate="true"
      text="Redirecting..."
      size="lg"
      state="loading"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { RouteLocationRaw } from "vue-router";
import { useStore } from "vuex";
import { explorerActions } from "@/widgets/explorer";
import { useDefaultSource } from "@/widgets/explorer/lib/useDefaultSource";
import { matchSources } from "@/pages/info/goto/matchSources";
import type { Source } from "@/processes/exploreReports/model/interfaces/files/SourceIndex";
import BlackHoleLoader from "@/shared/ui/blackHoleLoader";

const route = useRoute();
const router = useRouter();
const store = useStore();
const { getDefaultSource, getDefaultSourceRelease } = useDefaultSource();

const reportRouteName = route.params.reportRouteName as string;
const domain = route.query.domain as string | undefined;
const concept = route.query.concept as string | undefined;
const extraParams = {
  ...(domain && { domain }),
  ...(concept && { concept }),
};

const unresolvedSource = ref<string | null>(null);
const sourceChoices = ref<Source[]>([]);
const failed = ref(false);

function redirect(location: RouteLocationRaw): void {
  try {
    router.resolve(location);
  } catch {
    failed.value = true;
    return;
  }
  router.replace(location);
}

function reportLocation(
  source: Source,
  release: string | undefined,
): RouteLocationRaw {
  return {
    name: reportRouteName,
    params: {
      ...extraParams,
      cdm: source.cdm_source_key,
      release: release ?? source.releases[0]?.release_id,
    },
  };
}

function isNetworkReport(): boolean {
  const target = router.getRoutes().find((r) => r.name === reportRouteName);
  return target !== undefined && !target.path.includes(":cdm");
}

onMounted(async () => {
  if (!store.getters.explorerLoaded) {
    await store.dispatch(explorerActions.FETCH_INDEX, {
      route: route.params,
    });
  }

  // networkComparisonTool's own path chains multiple optional positional
  // params (:report?/:cdm?/:release?/:domain?/:concept?) starting with one
  // we never set — passing cdm/release would land them in the wrong slot
  // positionally, silently swapping on the next reload of the resulting URL.
  if (isNetworkReport() || reportRouteName === "networkComparisonTool") {
    redirect({ name: reportRouteName });
    return;
  }

  const sources: Source[] = store.getters.getSources ?? [];
  const requested = (route.query.cdm ?? route.query.source) as
    string | undefined;
  if (requested) {
    const matches = matchSources(sources, requested);
    if (matches.length === 1) {
      redirect(
        reportLocation(matches[0], route.query.release as string | undefined),
      );
      return;
    }
    if (!sources.length) {
      failed.value = true;
      return;
    }
    sourceChoices.value = matches.length > 0 ? matches : sources;
    unresolvedSource.value = requested;
    return;
  }

  const defaults = getDefaultSourceRelease() ?? getDefaultSource();
  redirect({
    name: reportRouteName,
    params: { ...extraParams, ...(defaults ?? {}) },
  });
});
</script>

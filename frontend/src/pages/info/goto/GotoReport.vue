<template>
  <div class="flex flex-col justify-center items-center h-[50vh]">
    <BlackHoleLoader
      :escalate="true"
      text="Redirecting..."
      size="lg"
      state="loading"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useStore } from "vuex";
import { explorerActions } from "@/widgets/explorer";
import { useDefaultSource } from "@/widgets/explorer/lib/useDefaultSource";
import BlackHoleLoader from "@/shared/ui/blackHoleLoader";

const route = useRoute();
const router = useRouter();
const store = useStore();
const { getDefaultSourceRelease } = useDefaultSource();

onMounted(async () => {
  if (!store.getters.explorerLoaded) {
    await store.dispatch(explorerActions.FETCH_INDEX, {
      route: route.params,
    });
  }

  const reportRouteName = route.params.reportRouteName as string;

  // networkComparisonTool's own path chains multiple optional positional
  // params (:report?/:cdm?/:release?/:domain?/:concept?) starting with one
  // we never set — passing cdm/release would land them in the wrong slot
  // positionally, silently swapping on the next reload of the resulting URL.
  if (reportRouteName === "networkComparisonTool") {
    router.replace({ name: reportRouteName });
    return;
  }

  // Exact cdm/release (e.g. from an annotation's recorded scope) skip default
  // resolution entirely and land precisely, rather than on a guessed default.
  const exactCdm = route.query.cdm as string | undefined;
  const exactRelease = route.query.release as string | undefined;
  if (exactCdm) {
    router.replace({
      name: reportRouteName,
      params: exactRelease
        ? { cdm: exactCdm, release: exactRelease }
        : { cdm: exactCdm },
    });
    return;
  }

  const defaults = getDefaultSourceRelease();
  router.replace({ name: reportRouteName, params: defaults ?? {} });
});
</script>

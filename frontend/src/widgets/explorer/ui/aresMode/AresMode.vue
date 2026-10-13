<template>
  <TransitionGroup
    v-if="hasData"
    tag="div"
    name="explorer-dropdown"
    class="flex flex-row items-end"
  >
    <FloatLabel key="folder">
      <Dropdown
        ref="folderSelect"
        inputId="folder"
        :model-value="store.getters.getSelectedFolder"
        @update:modelValue="changeFolder"
        :options="config.folders"
        optionLabel="name"
      >
        <template #option="{ option }">
          <div class="flex items-center gap-2">
            <SvgIcon type="mdi" :path="option.icon" />
            <span>{{ option.name }}</span>
          </div>
        </template>
      </Dropdown>
      <label class="font-light text-surface-500" for="folder"
        >Report category</label
      >
    </FloatLabel>

    <div v-if="showSourceSelector" key="source" class="explorer-dropdown-group">
      <SvgIcon class="chevron" type="mdi" :path="mdiChevronRight" />
      <FloatLabel>
        <Dropdown
          ref="sourceSelect"
          inputId="source"
          :model-value="store.getters.getSelectedSource"
          @update:modelValue="changeSource"
          :options="store.getters.getSources"
          optionLabel="cdm_source_abbreviation"
        />
        <label class="left-3 font-light text-surface-500" for="source"
          >Source</label
        >
      </FloatLabel>
    </div>

    <div
      v-if="showReleaseSelector"
      key="release"
      class="explorer-dropdown-group"
    >
      <SvgIcon class="chevron" type="mdi" :path="mdiChevronRight" />
      <FloatLabel>
        <Dropdown
          ref="releaseSelect"
          inputId="release"
          :model-value="store.getters.getSelectedRelease"
          @update:modelValue="changeRelease"
          :options="store.getters.getReleases"
          optionLabel="release_name"
        />
        <label
          class="relative left-3 top-0 font-light text-surface-500"
          for="release"
          >Release</label
        >
      </FloatLabel>
    </div>

    <div key="report" class="explorer-dropdown-group">
      <SvgIcon class="chevron" type="mdi" :path="mdiChevronRight" />
      <FloatLabel>
        <CascadeSelect
          ref="reportSelect"
          inputId="report"
          :options="store.getters.getFilteredReports"
          :model-value="store.getters.getSelectedReport"
          @update:modelValue="changeReport"
          optionLabel="name"
          optionGroupLabel="name"
          :optionGroupChildren="['reports']"
        >
          <template #option="{ option }">
            <div class="flex items-center gap-2">
              <SvgIcon type="mdi" :path="option.icon" />
              <span>{{ option.name }}</span>
            </div>
          </template>
        </CascadeSelect>
        <label class="font-light text-surface-500" for="report">Report</label>
      </FloatLabel>
    </div>

    <div v-if="conceptParam" key="concept" class="explorer-dropdown-group">
      <FloatLabel>
        <InputText inputId="concept" :value="String(conceptParam)" readonly />
        <label class="font-light text-surface-500" for="concept"
          >Concept ID</label
        >
      </FloatLabel>
    </div>

    <div v-if="cohortParam" key="cohort" class="explorer-dropdown-group">
      <FloatLabel>
        <InputText inputId="cohort" :value="String(cohortParam)" readonly />
        <label class="font-light text-surface-500" for="cohort"
          >Cohort ID</label
        >
      </FloatLabel>
    </div>
  </TransitionGroup>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useStore } from "vuex";
import { useRoute, useRouter } from "vue-router";
import CascadeSelect from "primevue/cascadeselect";
import Dropdown from "primevue/dropdown";
import FloatLabel from "primevue/floatlabel";
import InputText from "primevue/inputtext";
import SvgIcon from "@/shared/ui/svgIcon";
import { mdiChevronRight } from "@mdi/js";
import config from "@/widgets/explorer/config";
import { useDefaultSource } from "@/widgets/explorer/lib/useDefaultSource";
import { ADD_ALERT } from "@/widgets/snackbar/model/store/actions.type";
import type {
  Source,
  SourceRelease,
} from "@/processes/exploreReports/model/interfaces/files/SourceIndex";

interface FolderOption {
  key: string;
  name: string;
  icon: string;
}

interface ReportOption {
  routeName: string;
  domain: string;
  name: string;
  icon: string;
}

const route = useRoute();
const router = useRouter();
const store = useStore();
const { getDefaultSource, getDefaultSourceRelease } = useDefaultSource();

const folderSelect = ref(null);
const sourceSelect = ref(null);
const releaseSelect = ref(null);
const reportSelect = ref(null);

// Overlays are appended to body, so they don't follow the sticky explorer on scroll
function hideOpenOverlays(event: Event): void {
  for (const select of [
    folderSelect,
    sourceSelect,
    releaseSelect,
    reportSelect,
  ]) {
    const instance = select.value;
    if (!instance?.overlayVisible) continue;
    const overlay: HTMLElement | null = instance.overlay;
    if (overlay?.contains(event.target as Node)) continue;
    if (overlay) {
      // Pin the panel under the sticky trigger so it fades in place instead of scrolling away
      instance.alignOverlay();
      const { top, left } = overlay.getBoundingClientRect();
      Object.assign(overlay.style, {
        position: "fixed",
        top: `${top}px`,
        left: `${left}px`,
      });
    }
    instance.hide();
  }
}

onMounted(() => {
  window.addEventListener("scroll", hideOpenOverlays, {
    capture: true,
    passive: true,
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", hideOpenOverlays, { capture: true });
});

const hasData = computed(() => !!store.getters.getSelectedFolder);
const conceptParam = computed(() => route.params.concept || null);
const cohortParam = computed(() => route.params.cohort_id || null);

const showSourceSelector = computed(() => {
  const folder = store.getters.getSelectedFolder;
  if (!folder) return false;
  return folder.key === "datasource" || folder.key === "cdm";
});

const showReleaseSelector = computed(() => {
  const folder = store.getters.getSelectedFolder;
  if (!folder) return false;
  return folder.key === "cdm";
});

function changeSource(source: Source): void {
  const folder = store.getters.getSelectedFolder;
  if (!folder) return;
  const release = folder.key === "cdm" ? source.releases[0].release_id : null;
  router.push({
    params: { ...route.params, cdm: source.cdm_source_key, release },
  });
}

function changeRelease(release: SourceRelease): void {
  router.push({ params: { ...route.params, release: release.release_id } });
}

function changeFolder(folder: FolderOption): void {
  const settings = store.getters.getSettings;
  const sources = store.getters.getSources;
  if (!settings || !sources?.length) return;

  if (folder.key === "datasource") {
    const result = getDefaultSource();
    if (!result) return;
    router.push({ name: folder.key, params: { cdm: result.cdm } });
    return;
  }

  if (folder.key === "cdm") {
    const result = getDefaultSourceRelease();
    if (!result) return;
    router.push({
      name: folder.key,
      params: { cdm: result.cdm, release: result.release },
    });
    return;
  }

  router.push({ name: folder.key });
}

watch(
  () => [
    store.getters.getSources,
    store.getters.getSelectedFolder,
    route.params.cdm,
    route.params.release,
  ],
  () => {
    const folder = store.getters.getSelectedFolder;
    const sources = store.getters.getSources;
    if (!folder || !sources?.length) return;
    if (folder.key !== "datasource" && folder.key !== "cdm") return;
    if (!route.params.cdm) return;

    const selectedSource: Source = store.getters.getSelectedSource;

    if (!selectedSource) {
      const fallback =
        folder.key === "cdm" ? getDefaultSourceRelease() : getDefaultSource();
      if (!fallback) return;
      store.dispatch(ADD_ALERT, {
        status: "Data source not found",
        message: `Data source "${route.params.cdm}" was not found. Showing the default source instead.`,
      });
      router.replace({ params: { ...route.params, ...fallback } });
      return;
    }

    if (
      folder.key === "cdm" &&
      route.params.release &&
      !store.getters.getSelectedRelease
    ) {
      const fallbackRelease = selectedSource.releases[0]?.release_id;
      if (!fallbackRelease) return;
      store.dispatch(ADD_ALERT, {
        status: "Release not found",
        message: `Release "${route.params.release}" was not found. Showing the default release instead.`,
      });
      router.replace({ params: { ...route.params, release: fallbackRelease } });
    }
  },
  { immediate: true },
);

function changeReport(report: ReportOption): void {
  if (!report) return;
  router.push({
    name: report.routeName,
    params: { ...route.params, domain: report.domain, concept: "" },
  });
}
</script>

<style scoped lang="scss">
.explorer-dropdown-group {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  padding-left: 1rem;
  box-sizing: border-box;
}

.explorer-dropdown-move {
  transition: transform 0.2s ease;
}

.explorer-dropdown-enter-active,
.explorer-dropdown-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    max-width 0.2s ease;
  overflow: hidden;
  max-width: 400px;
}

.explorer-dropdown-enter-from,
.explorer-dropdown-leave-to {
  opacity: 0;
  transform: translateX(-10px);
  max-width: 0;
}

.chevron {
  opacity: 0.25;
  margin-bottom: 0.5rem;
  flex-shrink: 0;
  transform: scale(0.6);
  margin-left: -0.75rem;
  margin-right: -0.75rem;
  color: var(--color-text);
}
</style>

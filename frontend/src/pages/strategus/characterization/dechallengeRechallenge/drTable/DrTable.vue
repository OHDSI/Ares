<template>
  <div>
    <TableToolbar
      v-model:search="search"
      v-model:columns="selectedColumns"
      :column-options="drColumnOptions"
      v-model:show-filters="showFilters"
      v-model:fullscreen="localFullscreen"
      :table-ref="tableRef"
      :rows="filteredRows"
      :search-error="searchError"
      :search-suggestions="searchSuggestions"
      filename="dechallenge-rechallenge"
      :has-active-filters="hasActiveFilters"
      @clear-filters="clearFilters"
    />
    <DataTable
      ref="tableRef"
      :value="filteredRows"
      :paginator="filteredRows.length > 25"
      :rows="25"
      sortMode="multiple"
      removableSort
      :striped-rows="store.getters.getSettings.strippedRows"
      size="small"
      class="result-table"
    >
      <Column
        :hidden="!selectedColumns.includes('databaseName')"
        style="text-align: start"
        :pt="{ headerContent: 'justify-start' }"
        field="databaseName"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{ $t("common.database") }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.databaseName"
              :placeholder="$t('common.search')"
            />
          </div>
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('dechallengeStopInterval')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="dechallengeStopInterval"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.stopInterval")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.dechallengeStopInterval"
              type="numeric"
            />
          </div>
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('dechallengeEvaluationWindow')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="dechallengeEvaluationWindow"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.evalWindow")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.dechallengeEvaluationWindow"
              type="numeric"
            />
          </div>
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('numExposureEras')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="numExposureEras"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.numExpEras")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.numExposureEras"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.numExposureEras)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('numPersonsExposed')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="numPersonsExposed"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.numExposed")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.numPersonsExposed"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.numPersonsExposed)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('numCases')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="numCases"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{ $t("strategus.characterization.dechal.numCases") }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.numCases"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.numCases)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('dechallengeAttempt')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="dechallengeAttempt"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.numDAttempt")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.dechallengeAttempt"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.dechallengeAttempt)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('dechallengeFail')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="dechallengeFail"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{ $t("strategus.characterization.dechal.numDFail") }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.dechallengeFail"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.dechallengeFail)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('dechallengeSuccess')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="dechallengeSuccess"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.numDSuccess")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.dechallengeSuccess"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.dechallengeSuccess)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('pctDechallengeAttempt')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="pctDechallengeAttempt"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.pctDAttempt")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.pctDechallengeAttempt"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">{{
          formatPct(rowData.pctDechallengeAttempt)
        }}</template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('pctDechallengeSuccess')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="pctDechallengeSuccess"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.pctDSuccess")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.pctDechallengeSuccess"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">{{
          formatPct(rowData.pctDechallengeSuccess)
        }}</template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('pctDechallengeFail')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="pctDechallengeFail"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{ $t("strategus.characterization.dechal.pctDFail") }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.pctDechallengeFail"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">{{
          formatPct(rowData.pctDechallengeFail)
        }}</template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('rechallengeAttempt')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="rechallengeAttempt"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.numRAttempt")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.rechallengeAttempt"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.rechallengeAttempt)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('rechallengeFail')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="rechallengeFail"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{ $t("strategus.characterization.dechal.numRFail") }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.rechallengeFail"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.rechallengeFail)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('rechallengeSuccess')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="rechallengeSuccess"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.numRSuccess")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.rechallengeSuccess"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">
          <CensoredCell :text="formatCensored(rowData.rechallengeSuccess)" />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('pctRechallengeAttempt')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="pctRechallengeAttempt"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.pctRAttempt")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.pctRechallengeAttempt"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">{{
          formatPct(rowData.pctRechallengeAttempt)
        }}</template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('pctRechallengeSuccess')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="pctRechallengeSuccess"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{
              $t("strategus.characterization.dechal.pctRSuccess")
            }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.pctRechallengeSuccess"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">{{
          formatPct(rowData.pctRechallengeSuccess)
        }}</template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('pctRechallengeFail')"
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        field="pctRechallengeFail"
        sortable
        :showFilterMenu="false"
      >
        <template #header>
          <div class="col-header-with-filter">
            <span>{{ $t("strategus.characterization.dechal.pctRFail") }}</span>
            <FilterInput
              v-if="showFilters"
              :filterObj="tableFilters.pctRechallengeFail"
              type="numeric"
            />
          </div>
        </template>
        <template #body="{ data: rowData }">{{
          formatPct(rowData.pctRechallengeFail)
        }}</template>
      </Column>
      <Column
        :header="$t('strategus.characterization.dechal.fails')"
        style="width: 56px; text-align: center"
        :pt="{ headerContent: 'justify-center' }"
      >
        <template #body="{ data: rowData, index }">
          <Tooltip
            :text="$t('strategus.characterization.dechal.viewFailCases')"
          >
            <Button
              icon="pi pi-chart-line"
              size="small"
              severity="secondary"
              text
              rounded
              @click="showFails(rowData, index)"
            />
          </Tooltip>
        </template>
      </Column>
    </DataTable>

    <Teleport to="body">
      <Transition name="fails-modal">
        <div
          v-if="failsDialogVisible"
          class="fails-modal-backdrop"
          @click.self="failsDialogVisible = false"
        >
          <div class="fails-modal-panel section">
            <div class="fails-modal-header">
              <span class="fails-modal-title">{{
                $t("strategus.characterization.dechal.failedCasesTitle")
              }}</span>
              <Button
                icon="pi pi-times"
                severity="secondary"
                text
                rounded
                size="small"
                @click="failsDialogVisible = false"
              />
            </div>
            <div v-if="failPlotData.length" class="fails-chart-container">
              <Chart
                :data="failPlotData"
                :chartSpec="failsChartSpec"
                id="fails-chart"
                height="460px"
              />
            </div>
            <p v-else class="table-note">
              {{ $t("strategus.characterization.dechal.noFails") }}
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import Chart from "@/widgets/echarts/echarts";
import { failsChartSpec } from "../chartSpec";

import TableToolbar from "@/widgets/tableToolbar";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";
import FilterInput from "../../shared/filterInput";
import CensoredCell from "../../shared/censoredCell";
import Tooltip from "@/shared/ui/tooltip";
import { FilterMatchMode } from "primevue/api";
import { useTableFilter } from "../../shared/useTableFilter";

import { StrategusService } from "@/shared/api/aresApi/services/strategusService";
import { formatCensored, formatPct } from "@/shared/lib/formatters";
import { useStore } from "vuex";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { useTableUrlState } from "@/shared/lib/composables/useTableUrlState";

const { t } = useI18n();

const props = defineProps<{
  data: any[];
  isFullscreen: boolean;
  targetId: number;
  outcomeId: number;
}>();

const emit = defineEmits<{
  (e: "update:fullscreen", val: boolean): void;
}>();

const store = useStore();

const localFullscreen = computed({
  get: () => props.isFullscreen,
  set: (val: boolean) => emit("update:fullscreen", val),
});

const STORAGE_KEY = "char:dechalRechal";
const urlState = useTableUrlState(STORAGE_KEY);

const drColumnOptions = [
  { label: t("common.database"), key: "databaseName" },
  {
    label: t("strategus.characterization.dechal.stopInterval"),
    key: "dechallengeStopInterval",
  },
  {
    label: t("strategus.characterization.dechal.evalWindow"),
    key: "dechallengeEvaluationWindow",
  },
  {
    label: t("strategus.characterization.dechal.numExpEras"),
    key: "numExposureEras",
  },
  {
    label: t("strategus.characterization.dechal.numExposed"),
    key: "numPersonsExposed",
  },
  { label: t("strategus.characterization.dechal.numCases"), key: "numCases" },
  {
    label: t("strategus.characterization.dechal.numDAttempt"),
    key: "dechallengeAttempt",
  },
  {
    label: t("strategus.characterization.dechal.numDFail"),
    key: "dechallengeFail",
  },
  {
    label: t("strategus.characterization.dechal.numDSuccess"),
    key: "dechallengeSuccess",
  },
  {
    label: t("strategus.characterization.dechal.pctDAttempt"),
    key: "pctDechallengeAttempt",
  },
  {
    label: t("strategus.characterization.dechal.pctDSuccess"),
    key: "pctDechallengeSuccess",
  },
  {
    label: t("strategus.characterization.dechal.pctDFail"),
    key: "pctDechallengeFail",
  },
  {
    label: t("strategus.characterization.dechal.numRAttempt"),
    key: "rechallengeAttempt",
  },
  {
    label: t("strategus.characterization.dechal.numRFail"),
    key: "rechallengeFail",
  },
  {
    label: t("strategus.characterization.dechal.numRSuccess"),
    key: "rechallengeSuccess",
  },
  {
    label: t("strategus.characterization.dechal.pctRAttempt"),
    key: "pctRechallengeAttempt",
  },
  {
    label: t("strategus.characterization.dechal.pctRSuccess"),
    key: "pctRechallengeSuccess",
  },
  {
    label: t("strategus.characterization.dechal.pctRFail"),
    key: "pctRechallengeFail",
  },
];

const DR_DEFAULT_COLUMNS = [
  "databaseName",
  "dechallengeStopInterval",
  "dechallengeEvaluationWindow",
  "numExposureEras",
  "numPersonsExposed",
  "numCases",
  "dechallengeAttempt",
  "dechallengeFail",
  "dechallengeSuccess",
  "rechallengeAttempt",
  "rechallengeSuccess",
];

const _urlCols = urlState.readState().cols;
const selectedColumns = ref(
  _urlCols?.length
    ? _urlCols
    : store.getters.getSettings.columnSelection?.[STORAGE_KEY]?.length
      ? store.getters.getSettings.columnSelection[STORAGE_KEY]
      : DR_DEFAULT_COLUMNS,
);

let _tableReady = false;

watch(selectedColumns, (val) => {
  if (!_tableReady) return;
  urlState.writeState({ cols: val });
  store.dispatch(UPDATE_COLUMN_SELECTION, { [STORAGE_KEY]: val });
});

const tableRef = ref(null);
const search = ref("");
const showFilters = ref(false);

watch(search, (val) => {
  if (_tableReady) urlState.writeState({ search: val });
});
watch(showFilters, (val) => {
  if (_tableReady) urlState.writeState({ showFilters: val });
});

const tableFilters = ref({
  databaseName: { value: null as any, matchMode: FilterMatchMode.CONTAINS },
  dechallengeStopInterval: {
    value: null as any,
    matchMode: FilterMatchMode.EQUALS,
  },
  dechallengeEvaluationWindow: {
    value: null as any,
    matchMode: FilterMatchMode.EQUALS,
  },
  numExposureEras: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  numPersonsExposed: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  numCases: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  dechallengeAttempt: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  dechallengeFail: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  dechallengeSuccess: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  pctDechallengeAttempt: {
    value: null as any,
    matchMode: FilterMatchMode.EQUALS,
  },
  pctDechallengeSuccess: {
    value: null as any,
    matchMode: FilterMatchMode.EQUALS,
  },
  pctDechallengeFail: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  rechallengeAttempt: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  rechallengeFail: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  rechallengeSuccess: { value: null as any, matchMode: FilterMatchMode.EQUALS },
  pctRechallengeAttempt: {
    value: null as any,
    matchMode: FilterMatchMode.EQUALS,
  },
  pctRechallengeSuccess: {
    value: null as any,
    matchMode: FilterMatchMode.EQUALS,
  },
  pctRechallengeFail: { value: null as any, matchMode: FilterMatchMode.EQUALS },
});

const dropdownFilters = ref({} as Record<string, any>);

const searchSuggestions = [
  "databaseName",
  "dechallengeStopInterval",
  "dechallengeEvaluationWindow",
  "numExposureEras",
  "numPersonsExposed",
  "numCases",
  "dechallengeAttempt",
  "dechallengeFail",
  "dechallengeSuccess",
  "pctDechallengeAttempt",
  "pctDechallengeSuccess",
  "pctDechallengeFail",
  "rechallengeAttempt",
  "rechallengeFail",
  "rechallengeSuccess",
  "pctRechallengeAttempt",
  "pctRechallengeSuccess",
  "pctRechallengeFail",
];

const { filteredRows, applyNow, searchError, hasActiveFilters, clearFilters } =
  useTableFilter(
    () => props.data,
    dropdownFilters,
    tableFilters,
    search,
    ref({} as Record<string, string>),
    tableRef,
  );

watch(
  () => props.data,
  () => applyNow(),
  { immediate: true },
);

function writeFiltersToUrl() {
  if (!_tableReady) return;
  const merged: Record<string, any> = {};
  for (const [k, f] of Object.entries(tableFilters.value)) {
    if (f.value != null && f.value !== "")
      merged[k] = { v: f.value, m: f.matchMode };
  }
  urlState.writeState({ filters: Object.keys(merged).length ? merged : null });
}
watch(tableFilters, writeFiltersToUrl, { deep: true });

const failsDialogVisible = ref(false);
const failPlotData = ref([]);

async function fetchFailData(
  databaseId: number,
  stopInterval: number,
  evalWindow: number,
) {
  const res =
    await StrategusService.characterization.getDechallengeRechallengeFails(
      props.targetId,
      props.outcomeId,
      databaseId,
      stopInterval,
      evalWindow,
    );
  return res.data;
}

async function showFails(rowData: any, _index: number) {
  const data = await fetchFailData(
    rowData.databaseId,
    rowData.dechallengeStopInterval,
    rowData.dechallengeEvaluationWindow,
  );
  failPlotData.value = data?.length ? data : [];
  failsDialogVisible.value = true;
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && failsDialogVisible.value) {
    failsDialogVisible.value = false;
  }
}

onMounted(async () => {
  window.addEventListener("keydown", onKeyDown);
  const state = urlState.readState();
  if (state.search) search.value = state.search;
  if (state.showFilters) showFilters.value = true;
  if (state.filters) {
    for (const [k, v] of Object.entries(state.filters)) {
      if (k in tableFilters.value) {
        const e = v as any;
        if (e && typeof e === "object" && "v" in e) {
          tableFilters.value[k].value = e.v;
          tableFilters.value[k].matchMode = e.m;
        } else {
          tableFilters.value[k].value = e;
        }
      }
    }
    applyNow();
  }
  await nextTick();
  _tableReady = true;
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeyDown);
});
</script>

<style scoped>
@import "../../shared/styles.css";

.fails-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.fails-modal-panel {
  width: 80vw;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.fails-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fails-modal-title {
  font-weight: 600;
  font-size: 0.9375rem;
  color: #1e293b;
}

.dark .fails-modal-title {
  color: #e2e8f0;
}

.fails-chart-container {
  width: 100%;
}

:deep(.p-sortable-column-icon) {
  opacity: 0.15;
  transition: opacity 0.15s;
}
:deep(.p-sortable-column:hover .p-sortable-column-icon),
:deep(.p-highlight .p-sortable-column-icon) {
  opacity: 1;
}
</style>

<style>
.fails-modal-enter-active,
.fails-modal-leave-active {
  transition: opacity 0.2s ease;
}

.fails-modal-enter-active .fails-modal-panel,
.fails-modal-leave-active .fails-modal-panel {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.fails-modal-enter-from,
.fails-modal-leave-to {
  opacity: 0;
}

.fails-modal-enter-from .fails-modal-panel,
.fails-modal-leave-to .fails-modal-panel {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}
</style>

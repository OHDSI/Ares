<template>
  <div>
    <p class="table-note" v-if="covRef.length">
      {{
        $t("strategus.characterization.notes.continuousAcrossDatabases", {
          days: covRef[0]?.minPriorObservation,
        })
      }}
    </p>
    <TableToolbar
      v-model:search="search"
      v-model:columns="selectedColumns"
      :column-options="columnOptions"
      v-model:show-filters="showFilters"
      v-model:fullscreen="localFullscreen"
      :table-ref="tableRef"
      :rows="filteredRows"
      :search-error="searchError"
      :search-suggestions="searchSuggestions"
      :search-value-map="searchValueMap"
      filename="database-comparison-continuous"
      :has-active-filters="hasActiveFilters"
      @clear-filters="clearFilters"
    />
    <DataTable
      ref="tableRef"
      :value="filteredRows"
      :paginator="true"
      :rows="25"
      :rowsPerPageOptions="[10, 25, 50, 100]"
      sortMode="multiple"
      removableSort
      :striped-rows="store.getters.getSettings.strippedRows"
      size="small"
      class="result-table"
      :exportFilename="'database_comparison_continuous'"
    >
      <ColumnGroup type="header">
        <Row>
          <Column
            :hidden="!selectedColumns.includes('covariateName')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="covariateName"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{
                  $t("strategus.characterization.columns.covariate")
                }}</span>
                <FilterInput
                  v-if="showFilters"
                  :filterObj="tableFilters.covariateName"
                  :placeholder="$t('common.search')"
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('domain')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="domain"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{ $t("common.domain") }}</span>
                <Dropdown
                  v-if="showFilters"
                  v-model="dropdownFilters.domain"
                  :options="domainOptions"
                  :placeholder="$t('common.all')"
                  showClear
                  class="filter-dropdown"
                  @click.stop
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('concept')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="concept"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{ $t("common.concept") }}</span>
                <FilterInput
                  v-if="showFilters"
                  :filterObj="tableFilters.concept"
                  :placeholder="$t('common.search')"
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('timeWindow')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="timeWindow"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{
                  $t("strategus.characterization.columns.timeWindow")
                }}</span>
                <Dropdown
                  v-if="showFilters"
                  v-model="dropdownFilters.timeWindow"
                  :options="timeWindowOptions"
                  :placeholder="$t('common.all')"
                  showClear
                  class="filter-dropdown"
                  @click.stop
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('windowDays')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="windowDays"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{
                  $t("strategus.characterization.columns.windowDays")
                }}</span>
                <FilterInput
                  v-if="showFilters"
                  :filterObj="tableFilters.windowDays"
                  :placeholder="$t('common.search')"
                  type="numeric"
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('subType')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="subType"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{
                  $t("strategus.characterization.columns.subType")
                }}</span>
                <Dropdown
                  v-if="showFilters"
                  v-model="dropdownFilters.subType"
                  :options="subTypeOptions"
                  :placeholder="$t('common.all')"
                  showClear
                  class="filter-dropdown"
                  @click.stop
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('detail')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="detail"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{
                  $t("strategus.characterization.columns.detail")
                }}</span>
                <FilterInput
                  v-if="showFilters"
                  :filterObj="tableFilters.detail"
                  :placeholder="$t('common.search')"
                />
              </div>
            </template>
          </Column>
          <Column
            :hidden="!selectedColumns.includes('covariateId')"
            :pt="{ headerContent: 'justify-start' }"
            :rowspan="showFilters ? 3 : 2"
            sortField="covariateId"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{ $t("strategus.characterization.columns.id") }}</span>
                <FilterInput
                  v-if="showFilters"
                  :filterObj="tableFilters.covariateId"
                  :placeholder="$t('common.search')"
                />
              </div>
            </template>
          </Column>
          <Column
            v-for="ref in covRef"
            :key="'chdr-' + ref.id"
            :header="
              $t('strategus.characterization.databaseComparison.groupHeader', {
                name: ref.databaseName,
                n: ref.n,
              })
            "
            :hidden="groupHidden"
            :colspan="groupColspan"
            :pt="dbHeaderPt(ref.id)"
          />
          <Column
            :hidden="covRef.length !== 2 || !selectedColumns.includes('SMD')"
            :pt="{ headerContent: 'justify-end' }"
            :rowspan="3"
            sortField="SMD"
            sortable
          >
            <template #header>
              <div class="col-header-with-filter">
                <span>{{ $t("strategus.characterization.columns.smd") }}</span>
                <FilterInput
                  v-if="tableFilters.SMD"
                  :filterObj="tableFilters.SMD"
                  type="numeric"
                />
              </div>
            </template>
          </Column>
        </Row>
        <Row>
          <template v-for="ref in covRef" :key="'csub-' + ref.id">
            <Column
              :hidden="!selectedColumns.includes('statCount')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
              :header="$t('common.count')"
              :sortField="'countValue_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('mean')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
              :header="$t('common.mean')"
              :sortField="'averageValue_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('stdev')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
              :header="$t('common.stdev')"
              :sortField="'standardDeviation_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('median')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
              :header="$t('common.median')"
              :sortField="'medianValue_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('min')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
              :header="$t('common.min')"
              :sortField="'minValue_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('max')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
              :header="$t('common.max')"
              :sortField="'maxValue_' + ref.id"
              sortable
            />
          </template>
        </Row>
        <Row v-if="showFilters">
          <template v-for="ref in covRef" :key="'cflt-' + ref.id">
            <Column
              :hidden="!selectedColumns.includes('statCount')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['countValue_' + ref.id]"
                  :filterObj="tableFilters['countValue_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('mean')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['averageValue_' + ref.id]"
                  :filterObj="tableFilters['averageValue_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('stdev')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['standardDeviation_' + ref.id]"
                  :filterObj="tableFilters['standardDeviation_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('median')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['medianValue_' + ref.id]"
                  :filterObj="tableFilters['medianValue_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('min')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['minValue_' + ref.id]"
                  :filterObj="tableFilters['minValue_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('max')"
              :pt="{ ...dbSubPt(ref.id), headerContent: 'justify-end' }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['maxValue_' + ref.id]"
                  :filterObj="tableFilters['maxValue_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
          </template>
        </Row>
      </ColumnGroup>

      <Column
        :hidden="!selectedColumns.includes('covariateName')"
        field="covariateName"
        :showFilterMenu="false"
      >
        <template #filter="{ filterModel, filterCallback }">
          <InputText
            v-model="filterModel.value"
            @input="filterCallback()"
            :placeholder="$t('common.search')"
            size="small"
          />
        </template>
      </Column>
      <Column
        :hidden="!selectedColumns.includes('domain')"
        field="domain"
        style="text-align: start"
      />
      <Column
        :hidden="!selectedColumns.includes('concept')"
        field="concept"
        style="text-align: start"
      />
      <Column
        :hidden="!selectedColumns.includes('timeWindow')"
        field="timeWindow"
        style="text-align: start"
      />
      <Column
        :hidden="!selectedColumns.includes('windowDays')"
        field="windowDays"
        style="text-align: start"
      />
      <Column
        :hidden="!selectedColumns.includes('subType')"
        field="subType"
        style="text-align: start"
      />
      <Column
        :hidden="!selectedColumns.includes('detail')"
        field="detail"
        style="text-align: start"
      />
      <Column
        :hidden="!selectedColumns.includes('covariateId')"
        field="covariateId"
        sortable
        :showFilterMenu="false"
      />
      <template v-for="ref in covRef" :key="'ccol-' + ref.id">
        <Column
          :hidden="!selectedColumns.includes('statCount')"
          :field="'countValue_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="dbBodyPt(ref.id)"
        >
          <template #body="{ data }">
            <CensoredCell :text="formatCount(data['countValue_' + ref.id])" />
          </template>
          <template #filter="{ filterModel, filterCallback }">
            <InputText
              v-model="filterModel.value"
              @input="filterCallback()"
              :placeholder="$t('common.filter')"
              size="small"
            />
          </template>
        </Column>
        <Column
          :hidden="!selectedColumns.includes('mean')"
          :field="'averageValue_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="dbBodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNumCensored(data["averageValue_" + ref.id])
          }}</template>
          <template #filter="{ filterModel, filterCallback }">
            <InputText
              v-model="filterModel.value"
              @input="filterCallback()"
              :placeholder="$t('common.filter')"
              size="small"
            />
          </template>
        </Column>
        <Column
          :hidden="!selectedColumns.includes('stdev')"
          :field="'standardDeviation_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="dbBodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNumCensored(data["standardDeviation_" + ref.id])
          }}</template>
          <template #filter="{ filterModel, filterCallback }">
            <InputText
              v-model="filterModel.value"
              @input="filterCallback()"
              :placeholder="$t('common.filter')"
              size="small"
            />
          </template>
        </Column>
        <Column
          :hidden="!selectedColumns.includes('median')"
          :field="'medianValue_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="dbBodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNumCensored(data["medianValue_" + ref.id])
          }}</template>
          <template #filter="{ filterModel, filterCallback }">
            <InputText
              v-model="filterModel.value"
              @input="filterCallback()"
              :placeholder="$t('common.filter')"
              size="small"
            />
          </template>
        </Column>
        <Column
          :hidden="!selectedColumns.includes('min')"
          :field="'minValue_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="dbBodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNumCensored(data["minValue_" + ref.id])
          }}</template>
          <template #filter="{ filterModel, filterCallback }">
            <InputText
              v-model="filterModel.value"
              @input="filterCallback()"
              :placeholder="$t('common.filter')"
              size="small"
            />
          </template>
        </Column>
        <Column
          :hidden="!selectedColumns.includes('max')"
          :field="'maxValue_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="dbBodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNumCensored(data["maxValue_" + ref.id])
          }}</template>
          <template #filter="{ filterModel, filterCallback }">
            <InputText
              v-model="filterModel.value"
              @input="filterCallback()"
              :placeholder="$t('common.filter')"
              size="small"
            />
          </template>
        </Column>
      </template>
      <Column
        :hidden="covRef.length !== 2 || !selectedColumns.includes('SMD')"
        field="SMD"
        sortable
        :showFilterMenu="false"
      >
        <template #body="{ data }">{{
          data.SMD != null ? data.SMD.toFixed(4) : ""
        }}</template>
        <template #filter="{ filterModel, filterCallback }">
          <InputText
            v-model="filterModel.value"
            @input="filterCallback()"
            :placeholder="$t('common.filter')"
            size="small"
          />
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ref, computed, watch, onMounted, nextTick } from "vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import ColumnGroup from "primevue/columngroup";
import Row from "primevue/row";
import Dropdown from "primevue/dropdown";
import InputText from "primevue/inputtext";
import { FilterMatchMode } from "primevue/api";
import TableToolbar from "@/widgets/tableToolbar";
import FilterInput from "../../shared/filterInput";
import CensoredCell from "../../shared/censoredCell";
import { useGroupBanding } from "../../shared/useGroupBanding";
import { formatCount, formatNumCensored } from "@/shared/lib/formatters";
import { useStore } from "vuex";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { useTableFilter } from "../../shared/useTableFilter";
import { useTableUrlState } from "@/shared/lib/composables/useTableUrlState";
import {
  useDynamicColumnKeys,
  COVARIATE_FILTER_KEYS,
} from "../../shared/useDynamicColumnKeys";

const { t } = useI18n();

interface CovRefEntry {
  id: string;
  databaseName: string;
  n: number;
  minPriorObservation?: number;
}

const props = defineProps<{
  data: any[];
  covRef: CovRefEntry[];
  isFullscreen: boolean;
}>();

const emit = defineEmits<{
  (e: "update:fullscreen", val: boolean): void;
}>();

const store = useStore();

const STORAGE_KEY = "char:databaseComparison:continuous";
const urlState = useTableUrlState(STORAGE_KEY);

const columnOptions = [
  {
    label: t("strategus.characterization.columns.covariate"),
    key: "covariateName",
  },
  { label: t("common.domain"), key: "domain" },
  { label: t("common.concept"), key: "concept" },
  {
    label: t("strategus.characterization.columns.timeWindow"),
    key: "timeWindow",
  },
  {
    label: t("strategus.characterization.columns.windowDays"),
    key: "windowDays",
  },
  { label: t("strategus.characterization.columns.subType"), key: "subType" },
  { label: t("strategus.characterization.columns.detail"), key: "detail" },
  { label: t("strategus.characterization.columns.id"), key: "covariateId" },
  { label: t("common.count"), key: "statCount" },
  { label: t("common.mean"), key: "mean" },
  { label: t("common.stdev"), key: "stdev" },
  { label: t("common.median"), key: "median" },
  { label: t("common.min"), key: "min" },
  { label: t("common.max"), key: "max" },
  { label: t("strategus.characterization.columns.smd"), key: "SMD" },
];

const DEFAULT_COLUMNS = [
  "covariateName",
  "statCount",
  "mean",
  "stdev",
  "median",
  "min",
  "max",
  "SMD",
];

const _urlCols = urlState.readState().cols;
const selectedColumns = ref<string[]>(
  _urlCols?.length
    ? _urlCols
    : store.getters.getSettings.columnSelection?.[STORAGE_KEY]?.length
      ? store.getters.getSettings.columnSelection[STORAGE_KEY]
      : DEFAULT_COLUMNS,
);

let _tableReady = false;

watch(selectedColumns, (val) => {
  if (!_tableReady) return;
  urlState.writeState({ cols: val });
  store.dispatch(UPDATE_COLUMN_SELECTION, { [STORAGE_KEY]: val });
});

const localFullscreen = computed({
  get: () => props.isFullscreen,
  set: (val) => emit("update:fullscreen", val),
});

const search = ref("");
const showFilters = ref(false);
const tableRef = ref(null);

watch(search, (val) => {
  if (_tableReady) urlState.writeState({ search: val });
});
watch(showFilters, (val) => {
  if (_tableReady) urlState.writeState({ showFilters: val });
});

const tableFilters = ref<Record<string, { value: any; matchMode: string }>>({
  covariateName: { value: null, matchMode: FilterMatchMode.CONTAINS },
  concept: { value: null, matchMode: FilterMatchMode.CONTAINS },
  windowDays: { value: null, matchMode: FilterMatchMode.CONTAINS },
  detail: { value: null, matchMode: FilterMatchMode.CONTAINS },
  covariateId: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const dropdownFilters = ref<{
  domain: string | null;
  subType: string | null;
  timeWindow: string | null;
}>({ domain: null, subType: null, timeWindow: null });

const timeWindowOptions = ["temporal", "any_time_prior", "window"];

const domainOptions = computed(
  () =>
    [
      ...new Set(props.data.map((r: any) => r.domain).filter(Boolean)),
    ].sort() as string[],
);

const subTypeOptions = computed(
  () =>
    [
      ...new Set(props.data.map((r: any) => r.subType).filter(Boolean)),
    ].sort() as string[],
);

const contStatsKeys = [
  "countValue",
  "averageValue",
  "standardDeviation",
  "medianValue",
  "minValue",
  "maxValue",
];

const CONT_STAT_MAP: Record<string, string> = {
  count: "countValue",
  mean: "averageValue",
  stdev: "standardDeviation",
  median: "medianValue",
  min: "minValue",
  max: "maxValue",
};

const { keyMap, searchSuggestions } = useDynamicColumnKeys(() => props.covRef, {
  getName: (r) => r.databaseName,
  getId: (r) => r.id,
  getN: (r) => r.n,
  statMap: CONT_STAT_MAP,
  staticKeys: COVARIATE_FILTER_KEYS,
  conditionalKeys: () => (props.covRef.length === 2 ? ["SMD"] : []),
});

const searchValueMap = computed(() => ({
  domain: domainOptions.value,
  subType: subTypeOptions.value,
  timeWindow: timeWindowOptions,
}));

const { filteredRows, applyNow, searchError, hasActiveFilters, clearFilters } =
  useTableFilter(
    () => props.data,
    dropdownFilters,
    tableFilters,
    search,
    keyMap,
    tableRef,
  );

function writeFiltersToUrl() {
  if (!_tableReady) return;
  const merged: Record<string, any> = {};
  for (const [k, f] of Object.entries(tableFilters.value)) {
    if (f.value != null && f.value !== "")
      merged[k] = { v: f.value, m: f.matchMode };
  }
  for (const [k, v] of Object.entries(dropdownFilters.value)) {
    if (v != null) merged[k] = v;
  }
  urlState.writeState({ filters: Object.keys(merged).length ? merged : null });
}

watch(tableFilters, writeFiltersToUrl, { deep: true });
watch(dropdownFilters, writeFiltersToUrl, { deep: true });

onMounted(async () => {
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
      } else if (k in dropdownFilters.value)
        dropdownFilters.value[k] = v as string;
    }
    applyNow();
  }
  await nextTick();
  _tableReady = true;
});

watch(
  () => props.data,
  () => {
    dropdownFilters.value = { domain: null, subType: null, timeWindow: null };
    const base = {
      covariateName: { value: null, matchMode: FilterMatchMode.CONTAINS },
      concept: { value: null, matchMode: FilterMatchMode.CONTAINS },
      windowDays: { value: null, matchMode: FilterMatchMode.CONTAINS },
      detail: { value: null, matchMode: FilterMatchMode.CONTAINS },
      covariateId: { value: null, matchMode: FilterMatchMode.CONTAINS },
    } as Record<string, { value: any; matchMode: string }>;
    for (const ref of props.covRef) {
      for (const f of contStatsKeys) {
        base[`${f}_${ref.id}`] = {
          value: null,
          matchMode: FilterMatchMode.CONTAINS,
        };
      }
    }
    if (props.covRef.length === 2) {
      base.SMD = { value: null, matchMode: FilterMatchMode.CONTAINS };
    }
    tableFilters.value = base;
    applyNow();
  },
  { immediate: true },
);

const contColKeys = ["statCount", "mean", "stdev", "median", "min", "max"];

const groupColspan = computed(
  () =>
    contColKeys.filter((k) => selectedColumns.value.includes(k)).length || 1,
);

const groupHidden = computed(
  () => !contColKeys.some((k) => selectedColumns.value.includes(k)),
);

const dbIndexMap = computed(() => {
  const map: Record<string, number> = {};
  props.covRef.forEach((ref, i) => {
    map[ref.id] = i;
  });
  return map;
});

const { headerPt, subPt, bodyPt } = useGroupBanding();
const dbHeaderPt = (id: string) => headerPt(dbIndexMap.value[id] ?? 0);
const dbSubPt = (id: string) => subPt(dbIndexMap.value[id] ?? 0);
const dbBodyPt = (id: string) => bodyPt(dbIndexMap.value[id] ?? 0);
</script>

<style scoped>
@import "../../shared/styles.css";

.col-header-with-filter {
  display: flex;
  flex-direction: column;
  gap: 4px;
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

.filter-dropdown {
  width: 100%;
  font-size: 0.75rem;
}
:deep(.filter-dropdown .p-dropdown-label) {
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
}
</style>

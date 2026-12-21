<template>
  <div>
    <TableToolbar
      v-model:search="search"
      v-model:columns="selectedColumns"
      :column-options="rfColumnOptions"
      v-model:show-filters="showFilters"
      v-model:fullscreen="localFullscreen"
      :table-ref="tableRef"
      :rows="filteredRows"
      :search-error="searchError"
      :search-suggestions="searchSuggestions"
      :search-value-map="searchValueMap"
      filename="risk-factors-binary"
      :has-active-filters="hasActiveFilters"
      @clear-filters="clearFilters"
    >
      <div class="smd-threshold">
        <span class="smd-label">{{
          $t("strategus.characterization.riskFactors.absSmdAtLeast")
        }}</span>
        <div class="smd-filter">
          <Slider
            v-model="absSmdMin"
            :min="0"
            :max="smdMax"
            :step="0.01"
            class="smd-slider"
          />
          <span class="smd-val">{{ absSmdMin.toFixed(2) }}</span>
        </div>
      </div>
    </TableToolbar>
    <DataTable
      ref="tableRef"
      :value="filteredRows"
      :paginator="true"
      :rows="25"
      :rowsPerPageOptions="[10, 25, 50, 100]"
      paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
      :currentPageReportTemplate="
        $t('strategus.characterization.pageReport', {
          first: '{first}',
          last: '{last}',
          totalRecords: '{totalRecords}',
        })
      "
      sortMode="multiple"
      removableSort
      :striped-rows="store.getters.getSettings.strippedRows"
      size="small"
      class="result-table"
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
                  :placeholder="
                    $t('strategus.characterization.windowDaysPlaceholder')
                  "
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
            v-for="ref in rfRef"
            :key="'bhdr-' + ref.id"
            :header="
              $t('strategus.characterization.riskFactors.binaryGroupHeader', {
                name: ref.databaseName,
                cases: formatCensored(ref.caseN),
                nonCases: formatCensored(ref.nonCaseN),
              })
            "
            :hidden="dbGroupHidden"
            :colspan="dbColspan"
            :pt="headerPt(ref.id)"
          />
        </Row>
        <Row>
          <template v-for="ref in rfRef" :key="'bsub-' + ref.id">
            <Column
              :hidden="!selectedColumns.includes('caseCount')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
              :header="$t('strategus.characterization.riskFactors.caseCount')"
              :sortField="'caseCount_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('casePct')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
              :header="$t('strategus.characterization.riskFactors.casePercent')"
              :sortField="'caseAverage_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('nonCaseCount')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
              :header="
                $t('strategus.characterization.riskFactors.nonCaseCount')
              "
              :sortField="'nonCaseCount_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('nonCasePct')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
              :header="
                $t('strategus.characterization.riskFactors.nonCasePercent')
              "
              :sortField="'nonCaseAverage_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('SMD')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
              :header="$t('strategus.characterization.columns.smd')"
              :sortField="'SMD_' + ref.id"
              sortable
            />
            <Column
              :hidden="!selectedColumns.includes('absSMD')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
              :header="$t('strategus.characterization.columns.absSmd')"
              :sortField="'absSMD_' + ref.id"
              sortable
            />
          </template>
        </Row>
        <Row v-if="showFilters">
          <template v-for="ref in rfRef" :key="'bflt-' + ref.id">
            <Column
              :hidden="!selectedColumns.includes('caseCount')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['caseCount_' + ref.id]"
                  :filterObj="tableFilters['caseCount_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('casePct')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['caseAverage_' + ref.id]"
                  :filterObj="tableFilters['caseAverage_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('nonCaseCount')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['nonCaseCount_' + ref.id]"
                  :filterObj="tableFilters['nonCaseCount_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('nonCasePct')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['nonCaseAverage_' + ref.id]"
                  :filterObj="tableFilters['nonCaseAverage_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('SMD')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['SMD_' + ref.id]"
                  :filterObj="tableFilters['SMD_' + ref.id]"
                  input-style="width:100%"
                  type="numeric"
                />
              </template>
            </Column>
            <Column
              :hidden="!selectedColumns.includes('absSMD')"
              :pt="{
                ...subPt(ref.id),
                headerContent: 'justify-end',
              }"
            >
              <template #header>
                <FilterInput
                  v-if="tableFilters['absSMD_' + ref.id]"
                  :filterObj="tableFilters['absSMD_' + ref.id]"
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
        style="text-align: start"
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
      <template v-for="ref in rfRef" :key="'bcol-' + ref.id">
        <Column
          :hidden="!selectedColumns.includes('caseCount')"
          style="text-align: end"
          :field="'caseCount_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="bodyPt(ref.id)"
        >
          <template #body="{ data }">
            <CensoredCell :text="formatCensored(data['caseCount_' + ref.id])" />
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
          :hidden="!selectedColumns.includes('casePct')"
          style="text-align: end"
          :field="'caseAverage_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="bodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatPct(data["caseAverage_" + ref.id])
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
          :hidden="!selectedColumns.includes('nonCaseCount')"
          style="text-align: end"
          :field="'nonCaseCount_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="bodyPt(ref.id)"
        >
          <template #body="{ data }">
            <CensoredCell
              :text="formatCensored(data['nonCaseCount_' + ref.id])"
            />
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
          :hidden="!selectedColumns.includes('nonCasePct')"
          style="text-align: end"
          :field="'nonCaseAverage_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="bodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatPct(data["nonCaseAverage_" + ref.id])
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
          :hidden="!selectedColumns.includes('SMD')"
          style="text-align: end"
          :field="'SMD_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="bodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNum(data["SMD_" + ref.id])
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
          :hidden="!selectedColumns.includes('absSMD')"
          style="text-align: end"
          :field="'absSMD_' + ref.id"
          sortable
          :showFilterMenu="false"
          :pt="bodyPt(ref.id)"
        >
          <template #body="{ data }">{{
            formatNum(data["absSMD_" + ref.id])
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
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { useStore } from "vuex";
import { FilterMatchMode } from "primevue/api";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import ColumnGroup from "primevue/columngroup";
import Row from "primevue/row";
import Dropdown from "primevue/dropdown";
import Slider from "primevue/slider";
import InputText from "primevue/inputtext";
import TableToolbar from "@/widgets/tableToolbar";
import FilterInput from "../../shared/filterInput";
import CensoredCell from "../../shared/censoredCell";
import { useGroupBanding } from "../../shared/useGroupBanding";
import { formatCensored, formatPct, formatNum } from "@/shared/lib/formatters";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { useTableFilter } from "../../shared/useTableFilter";
import { useTableUrlState } from "@/shared/lib/composables/useTableUrlState";
import {
  useDynamicColumnKeys,
  COVARIATE_FILTER_KEYS,
} from "../../shared/useDynamicColumnKeys";

const { t } = useI18n();

const props = defineProps<{
  data: any[];
  rfRef: {
    id: string;
    databaseName: string;
    caseN: number;
    nonCaseN: number;
  }[];
  isFullscreen: boolean;
  helpTextObs: number | null;
}>();

const emit = defineEmits<{
  "update:fullscreen": [value: boolean];
}>();

const localFullscreen = computed({
  get: () => props.isFullscreen,
  set: (val) => emit("update:fullscreen", val),
});

const store = useStore();
const {
  headerPt: bandHeaderPt,
  subPt: bandSubPt,
  bodyPt: bandBodyPt,
} = useGroupBanding();

const STORAGE_KEY = "char:riskFactors:binary";
const urlState = useTableUrlState(STORAGE_KEY);

const rfColumnOptions = [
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
  {
    label: t("strategus.characterization.riskFactors.caseCount"),
    key: "caseCount",
  },
  {
    label: t("strategus.characterization.riskFactors.casePercent"),
    key: "casePct",
  },
  {
    label: t("strategus.characterization.riskFactors.nonCaseCount"),
    key: "nonCaseCount",
  },
  {
    label: t("strategus.characterization.riskFactors.nonCasePercent"),
    key: "nonCasePct",
  },
  { label: t("strategus.characterization.columns.smd"), key: "SMD" },
  { label: t("strategus.characterization.columns.absSmd"), key: "absSMD" },
];

const RF_DEFAULT = [
  "covariateName",
  "caseCount",
  "casePct",
  "nonCaseCount",
  "nonCasePct",
  "absSMD",
];

const _urlCols = urlState.readState().cols;
const selectedColumns = ref<string[]>(
  _urlCols?.length
    ? _urlCols
    : store.getters.getSettings.columnSelection?.[STORAGE_KEY]?.length
      ? store.getters.getSettings.columnSelection[STORAGE_KEY]
      : RF_DEFAULT,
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
const absSmdMin = ref(0);
const smdMax = ref(2);

watch(search, (val) => {
  if (_tableReady) urlState.writeState({ search: val });
});
watch(showFilters, (val) => {
  if (_tableReady) urlState.writeState({ showFilters: val });
});

const tableFilters = ref<Record<string, any>>({
  covariateName: { value: null, matchMode: FilterMatchMode.CONTAINS },
  concept: { value: null, matchMode: FilterMatchMode.CONTAINS },
  windowDays: { value: null, matchMode: FilterMatchMode.CONTAINS },
  detail: { value: null, matchMode: FilterMatchMode.CONTAINS },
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

const { keyMap, searchSuggestions } = useDynamicColumnKeys(() => props.rfRef, {
  getName: (r) => r.databaseName,
  getId: (r) => r.id,
  getN: (r) => r.caseN,
  statMap: {
    "case.count": "caseCount",
    "case.pct": "caseAverage",
    "noncase.count": "nonCaseCount",
    "noncase.pct": "nonCaseAverage",
    smd: "SMD",
    abssmd: "absSMD",
  },
  staticKeys: COVARIATE_FILTER_KEYS,
});

const searchValueMap = computed(() => ({
  domain: domainOptions.value,
  subType: subTypeOptions.value,
  timeWindow: timeWindowOptions,
}));

const {
  filteredRows: _rows,
  applyNow,
  searchError,
  hasActiveFilters: _hasBaseFilters,
  clearFilters: _clearBaseFilters,
} = useTableFilter(
  () => props.data,
  dropdownFilters,
  tableFilters,
  search,
  keyMap,
  tableRef,
);

const hasActiveFilters = computed(
  () => _hasBaseFilters.value || absSmdMin.value > 0,
);
function clearFilters() {
  _clearBaseFilters();
  absSmdMin.value = 0;
}

const filteredRows = computed(() => {
  if (absSmdMin.value <= 0) return _rows.value;
  return _rows.value.filter((r: any) =>
    props.rfRef.some((ref) => (r[`absSMD_${ref.id}`] ?? 0) >= absSmdMin.value),
  );
});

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
  if (absSmdMin.value > 0) merged["_smd"] = String(absSmdMin.value);
  urlState.writeState({ filters: Object.keys(merged).length ? merged : null });
}
watch(tableFilters, writeFiltersToUrl, { deep: true });
watch(dropdownFilters, writeFiltersToUrl, { deep: true });
watch(absSmdMin, writeFiltersToUrl);

onMounted(async () => {
  const state = urlState.readState();
  if (state.search) search.value = state.search;
  if (state.showFilters) showFilters.value = true;
  if (state.filters) {
    for (const [k, v] of Object.entries(state.filters)) {
      if (k === "_smd") {
        absSmdMin.value = parseFloat(v as string);
        continue;
      }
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
  () => props.rfRef,
  (newRefs) => {
    const f: Record<string, any> = {
      covariateName: { value: null, matchMode: FilterMatchMode.CONTAINS },
      concept: { value: null, matchMode: FilterMatchMode.CONTAINS },
      windowDays: { value: null, matchMode: FilterMatchMode.CONTAINS },
      detail: { value: null, matchMode: FilterMatchMode.CONTAINS },
    };
    for (const ref of newRefs) {
      for (const key of [
        "caseCount",
        "caseAverage",
        "nonCaseCount",
        "nonCaseAverage",
        "SMD",
        "absSMD",
      ]) {
        f[`${key}_${ref.id}`] = {
          value: null,
          matchMode: FilterMatchMode.CONTAINS,
        };
      }
    }
    tableFilters.value = f;
    dropdownFilters.value = { domain: null, subType: null, timeWindow: null };
    absSmdMin.value = 0;
    applyNow();
  },
  { immediate: true },
);

const dbIndexMap = computed(() => {
  const map: Record<string, number> = {};
  props.rfRef.forEach((ref, i) => {
    map[ref.id] = i;
  });
  return map;
});

const headerPt = (id: string) => bandHeaderPt(dbIndexMap.value[id] ?? 0);
const subPt = (id: string) => bandSubPt(dbIndexMap.value[id] ?? 0);
const bodyPt = (id: string) => bandBodyPt(dbIndexMap.value[id] ?? 0);

const dbColsCounted = computed(
  () =>
    [
      "caseCount",
      "casePct",
      "nonCaseCount",
      "nonCasePct",
      "SMD",
      "absSMD",
    ].filter((k) => selectedColumns.value.includes(k)).length,
);
const dbColspan = computed(() => dbColsCounted.value || 1);
const dbGroupHidden = computed(() => dbColsCounted.value === 0);
</script>

<style scoped>
@import "../../shared/styles.css";

.smd-threshold {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.smd-label {
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--color-text-muted);
}

.smd-filter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 120px;
}

.smd-slider {
  flex: 1;
  min-width: 70px;
}

.smd-val {
  font-size: 0.75rem;
  white-space: nowrap;
  color: var(--color-text-muted);
}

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
}
:deep(.filter-dropdown .p-dropdown-label) {
  padding: 0.2rem 0.4rem;
  font-size: 0.75rem;
}
:deep(.filter-dropdown .p-dropdown-trigger) {
  width: 1.5rem;
}
</style>

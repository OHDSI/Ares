<template>
  <DataTable
    ref="tableRef"
    :value="filteredRows"
    v-model:selection="localSelection"
    selectionMode="single"
    dataKey="cohortId"
    :paginator="props.value.length > 15"
    :rows="10"
    :rowsPerPageOptions="[10, 15, 25, 50]"
    size="small"
    :striped-rows="store.getters.getSettings.strippedRows"
    class="target-table"
    removableSort
  >
    <Column
      field="parentName"
      sortable
      :showFilterMenu="false"
      style="min-width: 150px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{ $t("strategus.characterization.columns.target") }}</span>
          <FilterInput
            :filterObj="tableFilters.parentName"
            :placeholder="$t('common.search')"
          />
        </div>
      </template>
    </Column>
    <Column
      field="cohortName"
      sortable
      :showFilterMenu="false"
      style="min-width: 250px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{ $t("strategus.characterization.columns.subset") }}</span>
          <FilterInput
            :filterObj="tableFilters.cohortName"
            :placeholder="$t('common.search')"
          />
        </div>
      </template>
    </Column>
    <Column
      field="cohortId"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{ $t("strategus.characterization.columns.id") }}</span>
          <FilterInput
            :filterObj="tableFilters.cohortId"
            :placeholder="$t('common.search')"
          />
        </div>
      </template>
    </Column>
    <Column
      field="databaseComparator"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{ $t("strategus.characterization.targetTable.dbComp") }}</span>
          <Dropdown
            v-model="dropdownFilters.databaseComparator"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.databaseComparator
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
    <Column
      field="cohortComparator"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{
            $t("strategus.characterization.targetTable.cohortComp")
          }}</span>
          <Dropdown
            v-model="dropdownFilters.cohortComparator"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.cohortComparator
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
    <Column
      field="dechalRechal"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{ $t("strategus.characterization.targetTable.dechal") }}</span>
          <Dropdown
            v-model="dropdownFilters.dechalRechal"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.dechalRechal
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
    <Column
      field="riskFactors"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{
            $t("strategus.characterization.analyses.riskFactors.label")
          }}</span>
          <Dropdown
            v-model="dropdownFilters.riskFactors"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.riskFactors
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
    <Column
      field="timeToEvent"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{ $t("strategus.characterization.targetTable.tte") }}</span>
          <Dropdown
            v-model="dropdownFilters.timeToEvent"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.timeToEvent
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
    <Column
      field="caseSeries"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{
            $t("strategus.characterization.analyses.caseSeries.label")
          }}</span>
          <Dropdown
            v-model="dropdownFilters.caseSeries"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.caseSeries
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
    <Column
      field="cohortIncidence"
      sortable
      :showFilterMenu="false"
      style="width: 80px"
    >
      <template #header>
        <div class="col-header-with-filter">
          <span>{{
            $t("strategus.characterization.targetTable.incidence")
          }}</span>
          <Dropdown
            v-model="dropdownFilters.cohortIncidence"
            :options="boolOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="$t('common.all')"
            showClear
            class="filter-dropdown"
            @click.stop
          />
        </div>
      </template>
      <template #body="{ data }">
        <i
          :class="
            data.cohortIncidence
              ? 'pi pi-check text-green-600 dark:text-green-400'
              : 'pi pi-times text-red-400 dark:text-slate-500'
          "
        />
      </template>
    </Column>
  </DataTable>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useStore } from "vuex";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Dropdown from "primevue/dropdown";
import { useI18n } from "vue-i18n";
import FilterInput from "../../shared/filterInput";
import { useTableFilter } from "../../shared/useTableFilter";

const props = defineProps<{
  value: any[];
  selection: any;
}>();

const emit = defineEmits<{
  (e: "update:selection", val: any): void;
}>();

const { t } = useI18n();
const store = useStore();

const localSelection = computed({
  get: () => props.selection,
  set: (val) => emit("update:selection", val),
});

const tableRef = ref(null);

const boolOptions = [
  { label: t("common.yes"), value: 1 },
  { label: t("common.no"), value: 0 },
];

const tableFilters = ref({
  parentName: { value: null as string | null, matchMode: "contains" },
  cohortName: { value: null as string | null, matchMode: "contains" },
  cohortId: { value: null as string | null, matchMode: "contains" },
});

const dropdownFilters = ref<Record<string, any>>({
  databaseComparator: null,
  cohortComparator: null,
  dechalRechal: null,
  riskFactors: null,
  timeToEvent: null,
  caseSeries: null,
  cohortIncidence: null,
});

const { filteredRows, applyNow } = useTableFilter(
  () => props.value,
  dropdownFilters,
  tableFilters,
  ref(""),
  ref({} as Record<string, string>),
  tableRef,
);

watch(
  () => props.value,
  () => applyNow(),
  { immediate: true },
);
</script>

<style scoped>
@import "../../shared/styles.css";

:deep(.filter-dropdown) {
  height: 1.5rem;
}
:deep(.filter-dropdown .p-dropdown-label) {
  padding: 0.2rem 1.25rem 0.2rem 0.4rem;
  font-size: 0.72rem;
}
:deep(.filter-dropdown .p-dropdown-trigger) {
  width: 1.5rem;
}
:deep(.filter-dropdown .p-dropdown-clear-icon) {
  right: 1.75rem;
}
</style>

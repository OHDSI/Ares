<template>
  <Panel :header="$t('reports.release.cohorts.characterization.title')">
    <div class="p-5">
      <DataTable
        :striped-rows="store.getters.getSettings.strippedRows"
        removable-sort
        size="small"
        :value="props.data"
        v-model:filters="filters"
        paginator
        :currentPageReportTemplate="
          $t('common.pageReport', {
            first: '{first}',
            last: '{last}',
            totalRecords: '{totalRecords}',
          })
        "
        paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
        filterDisplay="row"
        :globalFilterFields="[
          'covariate_name',
          'analysis_name',
          'temporal_choice',
          'domain_id',
        ]"
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
      >
        <template #header>
          <div class="flex flex-row gap-10">
            <InputGroup unstyled>
              <InputGroupAddon>
                <i class="pi pi-search"></i>
              </InputGroupAddon>
              <InputText
                class="rounded-r-lg"
                style="width: 45rem"
                unstyled
                :value="filters.global.value"
                @update:model-value="debouncedSearch($event, 'global')"
                :placeholder="$t('common.searchInTable')"
              />
            </InputGroup>
            <ColumnSelector
              compact
              v-model="selectedHeaders"
              :options="getHeaders"
              @update:modelValue="updateSettings"
            />
          </div>
        </template>
        <Column
          sortable
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :show-filter-menu="false"
          :show-clear-button="false"
          field="concept_id"
          :header="$t('common.conceptId')"
          :hidden="!selectedHeaders.includes('concept_id')"
        >
          <template #filter="{}">
            <InputText
              class="rounded-r-lg"
              :value="filters.concept_id.value"
              @update:model-value="debouncedSearch($event, 'concept_id')"
              :placeholder="$t('reports.release.cohorts.searchConcepts')"
            />
          </template>
        </Column>

        <Column
          sortable
          :show-filter-menu="false"
          :show-clear-button="false"
          field="covariate_name"
          :header="$t('reports.release.cohorts.characterization.covariateName')"
          :hidden="!selectedHeaders.includes('covariate_name')"
        >
          <template #filter="{}">
            <InputText
              class="rounded-r-lg"
              :value="filters.covariate_name.value"
              @update:model-value="debouncedSearch($event, 'covariate_name')"
              :placeholder="
                $t('reports.release.cohorts.characterization.searchCovariates')
              "
            />
          </template>
        </Column>
        <Column
          sortable
          :show-filter-menu="false"
          :show-clear-button="false"
          field="analysis_name"
          :header="$t('reports.release.cohorts.characterization.analysisName')"
          :hidden="!selectedHeaders.includes('analysis_name')"
        >
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              :maxSelectedLabels="2"
              show-clear
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="analysis_options"
              :placeholder="$t('reports.release.cohorts.filterValues')"
              class="p-column-filter w-full"
              style="min-width: 12rem"
            ></MultiSelect>
          </template>
        </Column>
        <Column
          sortable
          :show-filter-menu="false"
          :show-clear-button="false"
          field="domain_id"
          :header="$t('reports.release.cohorts.characterization.domainName')"
          :hidden="!selectedHeaders.includes('domain_id')"
        >
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              :maxSelectedLabels="2"
              show-clear
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="domain_options"
              :placeholder="$t('reports.release.cohorts.filterValues')"
              class="p-column-filter w-full"
              style="min-width: 12rem"
            ></MultiSelect>
          </template>
        </Column>
        <Column
          sortable
          :show-filter-menu="false"
          :show-clear-button="false"
          field="temporal_choice"
          :header="
            $t('reports.release.cohorts.characterization.temporalChoices')
          "
          :hidden="!selectedHeaders.includes('temporal_choice')"
        >
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              :maxSelectedLabels="2"
              show-clear
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="temporal_choice_options"
              :placeholder="$t('reports.release.cohorts.filterValues')"
              class="p-column-filter w-full"
              style="min-width: 12rem"
            ></MultiSelect>
          </template>
        </Column>
        <Column
          sortable
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          field="mean"
          :header="$t('common.mean')"
          :hidden="!selectedHeaders.includes('mean')"
        >
          <template #body="slotProps">
            {{
              slotProps.data.mean
                ? `${(slotProps.data.mean * 100).toFixed(2)} %`
                : $t("reports.release.shared.noData")
            }}
          </template>
        </Column>
        <Column
          sortable
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          field="sd"
          :header="$t('reports.release.cohorts.sd')"
          :hidden="!selectedHeaders.includes('sd')"
        >
          <template #body="slotProps">
            {{ parseFloat(slotProps.data.sd).toFixed(2) }}
          </template>
        </Column>
      </DataTable>
    </div>
  </Panel>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import Panel from "primevue/panel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useStore } from "vuex";
import { computed, ref, onMounted } from "vue";
import MultiSelect from "primevue/multiselect";
import { FilterMatchMode } from "primevue/api";
import InputGroup from "primevue/inputgroup";
import InputText from "primevue/inputtext";
import InputGroupAddon from "primevue/inputgroupaddon";
import { debounce } from "lodash";
import { useRoute, useRouter } from "vue-router";
import ColumnSelector from "@/shared/ui/columnSelector";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { getValuesArray } from "@/shared/lib/utils";

const { t } = useI18n();
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  domain_id: { value: null, matchMode: FilterMatchMode.IN },
  covariate_name: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
  analysis_name: { value: null, matchMode: FilterMatchMode.IN },
  temporal_choice: { value: null, matchMode: FilterMatchMode.IN },
  concept_id: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
});

const route = useRoute();

interface Props {
  data: [];
}

const headers = ref({
  domain_id: {
    label: t("common.domain"),
    sortable: true,
    key: "domain_id",
    align: "start",
    show: true,
  },
  covariate_name: {
    label: t("reports.release.cohorts.characterization.covariateName"),
    sortable: true,
    key: "covariate_name",
    align: "start",
    show: true,
  },
  analysis_name: {
    label: t("reports.release.cohorts.characterization.analysisName"),
    sortable: true,
    key: "analysis_name",
    align: "end",
    show: false,
  },
  temporal_choice: {
    label: t("reports.release.cohorts.characterization.temporalChoices"),
    sortable: true,
    key: "temporal_choice",
    align: "end",
    show: true,
  },
  concept_id: {
    label: t("common.conceptId"),
    sortable: true,
    key: "concept_id",
    align: "end",
    show: true,
  },
  mean: {
    label: t("common.mean"),
    sortable: true,
    key: "mean",
    align: "end",
    show: true,
  },
  sd: {
    label: t("reports.release.cohorts.sd"),
    sortable: true,
    key: "sd",
    align: "end",
    show: true,
  },
});

const selectedHeaders = ref([]);

const getHeaders = computed(() => {
  return Object.values(headers.value);
});

const debouncedSearch = debounce(function (data: string, field: string): void {
  filters.value[field].value = data;
}, 300);

const setDefaultSelectedHeaders = function () {
  const settings =
    store.getters.getSettings.columnSelection?.[route.name]
      ?.cohortCharacterization || [];

  const defaultHeaders = settings.length
    ? settings.map((val) => ({ ...headers.value[val], show: true }))
    : Object.values(headers.value);
  selectedHeaders.value = defaultHeaders
    .filter((value) => value.show)
    .reduce((acc, val) => [...acc, val.key], []);
};

const updateSettings = () => {
  const currentSelection =
    store.getters.getSettings.columnSelection?.[route.name] || {};
  const updatedSelection = {
    ...currentSelection,
    cohortCharacterization: selectedHeaders.value,
  };

  store.dispatch(UPDATE_COLUMN_SELECTION, {
    [route.name]: updatedSelection,
  });
};

onMounted(() => {
  setDefaultSelectedHeaders();
});

const props = defineProps<Props>();

const store = useStore();

const domain_options = computed(() => {
  return getValuesArray(props.data, "domain_id", true);
});
const analysis_options = computed(() => {
  return getValuesArray(props.data, "analysis_name", true);
});

const temporal_choice_options = computed(() => {
  return getValuesArray(props.data, "temporal_choice", true);
});
</script>

<style scoped>
.p-inputtext {
  width: 100%;
}
</style>

<template>
  <Panel :header="$t('reports.release.cohorts.indexEvent.title')">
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
          'concept_code',
          'concept_id',
          'concept_name',
          'vocabulary_id',
          'domain_field',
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
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          sortable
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
          field="concept_name"
          :header="$t('common.conceptName')"
          :hidden="!selectedHeaders.includes('concept_name')"
        >
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              :maxSelectedLabels="2"
              show-clear
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="concept_options"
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
          field="domain_field"
          :header="$t('reports.release.cohorts.indexEvent.domainField')"
          :hidden="!selectedHeaders.includes('domain_field')"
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
          field="vocabulary_id"
          :header="$t('reports.release.cohorts.indexEvent.vocabularyId')"
          :hidden="!selectedHeaders.includes('vocabulary_id')"
        >
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              :maxSelectedLabels="2"
              show-clear
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="vocabulary_id_options"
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
          field="subject_count"
          :header="$t('reports.release.cohorts.indexEvent.persons')"
          :hidden="!selectedHeaders.includes('subject_count')"
        >
          <template #body="slotProps">
            {{
              slotProps.data.subject_count
                ? formatComma(slotProps.data.subject_count)
                : $t("reports.release.shared.noData")
            }}
          </template>
        </Column>
        <Column
          sortable
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          field="concept_count"
          :header="$t('common.records')"
          :hidden="!selectedHeaders.includes('concept_count')"
        >
          <template #body="slotProps">
            {{
              slotProps.data.concept_count
                ? formatComma(slotProps.data.concept_count)
                : $t("reports.release.shared.noData")
            }}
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
import { computed, ref, onMounted, toRaw } from "vue";
import MultiSelect from "primevue/multiselect";
import { FilterMatchMode } from "primevue/api";
import InputGroup from "primevue/inputgroup";
import InputText from "primevue/inputtext";
import InputGroupAddon from "primevue/inputgroupaddon";
import ColumnSelector from "@/shared/ui/columnSelector";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { useRoute } from "vue-router";
import { formatComma } from "@/shared/lib/formatters";
import { debounce } from "lodash";
import { getValuesArray } from "@/shared/lib/utils";

const { t } = useI18n();
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  domain_field: { value: null, matchMode: FilterMatchMode.IN },
  concept_name: { value: null, matchMode: FilterMatchMode.IN },
  concept_code: { value: null, matchMode: FilterMatchMode.IN },
  vocabulary_id: { value: null, matchMode: FilterMatchMode.IN },
  concept_id: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
});

interface Props {
  data: [];
}

const headers = ref({
  domain_field: {
    label: t("reports.release.cohorts.indexEvent.domainField"),
    sortable: true,
    key: "domain_field",
    align: "start",
    show: true,
  },
  concept_name: {
    label: t("common.conceptName"),
    sortable: true,
    key: "concept_name",
    align: "start",
    show: true,
  },
  vocabulary_id: {
    label: t("reports.release.cohorts.indexEvent.vocabularyId"),
    sortable: true,
    key: "vocabulary_id",
    align: "end",
    show: false,
  },
  concept_id: {
    label: t("common.conceptId"),
    sortable: true,
    key: "concept_id",
    align: "end",
    show: true,
  },
  concept_count: {
    label: t("common.records"),
    sortable: true,
    key: "concept_count",
    align: "end",
    show: true,
  },
  subject_count: {
    label: t("reports.release.cohorts.indexEvent.persons"),
    sortable: true,
    key: "subject_count",
    align: "end",
    show: true,
  },
});

const route = useRoute();

const selectedHeaders = ref([]);

const getHeaders = computed(() => {
  return Object.values(headers.value);
});

const setDefaultSelectedHeaders = function () {
  const settings =
    store.getters.getSettings.columnSelection?.[route.name]
      ?.indexEventBreakdown || [];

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
    indexEventBreakdown: selectedHeaders.value,
  };

  store.dispatch(UPDATE_COLUMN_SELECTION, {
    [route.name]: updatedSelection,
  });
};

onMounted(() => {
  setDefaultSelectedHeaders();
});

const debouncedSearch = debounce(function (data: string, field: string): void {
  filters.value[field].value = data;
}, 300);

const props = defineProps<Props>();

const store = useStore();

const domain_options = computed(() => {
  return getValuesArray(props.data, "domain_field", true);
});

const concept_options = computed(() => {
  return getValuesArray(props.data, "concept_name", true);
});

const vocabulary_id_options = computed(() => {
  return getValuesArray(props.data, "vocabulary_id", true);
});
</script>

<style scoped>
.p-inputtext {
  width: 100%;
}
</style>

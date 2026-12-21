<template>
  <div class="flex flex-col gap-5">
    <Panel :header="$t('reports.network.unmapped.title')">
      <DataTable
        :striped-rows="store.getters.getSettings.strippedRows"
        removable-sort
        size="small"
        filterDisplay="row"
        :globalFilterFields="['CDM_TABLE_NAME', 'CDM_FIELD_NAME']"
        paginator
        :currentPageReportTemplate="
          $t('common.pageReport', {
            first: '{first}',
            last: '{last}',
            totalRecords: '{totalRecords}',
          })
        "
        paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
        v-model:filters="newFilters"
        :value="data"
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
      >
        <template #header>
          <div>
            <InputGroup unstyled>
              <InputGroupAddon>
                <i class="pi pi-search"></i>
              </InputGroupAddon>
              <InputText
                class="rounded-r-lg"
                style="width: 45rem"
                unstyled
                v-model="newFilters['global'].value"
                :placeholder="$t('common.searchInTable')"
              />
            </InputGroup>
          </div>
        </template>
        <Column
          :maxSelectedLabels="2"
          :show-filter-menu="false"
          :show-clear-button="false"
          sortable
          field="CDM_FIELD_NAME"
          filter-field="CDM_FIELD_NAME"
          :header="$t('reports.network.unmapped.cdmField')"
        >
          <template #body="{ data }">
            {{ data.CDM_FIELD_NAME }}
          </template>
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="cdmFieldOptions"
              :placeholder="$t('reports.network.unmapped.selectCdmField')"
              class="p-column-filter w-full"
            >
              <template #option="slotProps">
                {{ slotProps.option }}
              </template>
            </MultiSelect>
          </template>
        </Column>
        <Column
          :maxSelectedLabels="2"
          :show-filter-menu="false"
          :show-clear-button="false"
          sortable
          field="CDM_TABLE_NAME"
          filter-field="CDM_TABLE_NAME"
          :header="$t('reports.network.unmapped.cdmTable')"
        >
          <template #body="{ data }">
            {{ data.CDM_TABLE_NAME }}
          </template>
          <template #filter="{ filterModel, filterCallback }">
            <MultiSelect
              filter
              v-model="filterModel.value"
              @change="filterCallback()"
              :options="cdmTableOptions"
              :placeholder="$t('reports.network.unmapped.selectCdmTable')"
              class="p-column-filter w-full"
            >
              <template #option="slotProps">
                {{ slotProps.option }}
              </template>
            </MultiSelect>
          </template>
        </Column>
        <Column
          sortable
          :header="$t('reports.network.unmapped.sourceValue')"
          field="SOURCE_VALUE"
        >
        </Column>

        <Column
          sortable
          :header="$t('common.dataSources')"
          field="DATA_SOURCES"
        ></Column>
        <Column
          :pt="{ headerContent: 'justify-end' }"
          sortable
          :header="$t('reports.network.unmapped.numberOfDataSources')"
          field="DATA_SOURCE_COUNT"
        >
          <template #body="slotProps">
            <div class="flex justify-end">
              <span> {{ slotProps.data.DATA_SOURCE_COUNT }}</span>
            </div>
          </template>
        </Column>
        <Column
          :pt="{ headerContent: 'justify-end' }"
          sortable
          :header="$t('reports.network.unmapped.numberOfRecords')"
          field="RECORD_COUNT"
        >
          <template #body="slotProps">
            <div class="flex justify-end">
              <span>
                {{
                  slotProps.data.RECORD_COUNT
                    ? formatComma(slotProps.data.RECORD_COUNT)
                    : $t("reports.network.common.noData")
                }}</span
              >
            </div>
          </template>
        </Column>
      </DataTable>
    </Panel>

    <Panel :header="$t('reports.network.unmapped.pivotTable')">
      <Pivot
        :data="store.getters.getData.domainTable"
        :attributes="[
          'CDM_TABLE_NAME',
          'CDM_FIELD_NAME',
          'SOURCE_VALUE',
          'RECORD_COUNT',
          'DATA_SOURCES',
          'DATA_SOURCE_COUNT',
        ]"
        :aggregate-attrs="['RECORD_COUNT', 'DATA_SOURCE_COUNT']"
        :aggregator-names-list="['Count', 'Sum']"
      />
    </Panel>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useStore } from "vuex";
import InputGroup from "primevue/inputgroup";
import InputText from "primevue/inputtext";
import InputGroupAddon from "primevue/inputgroupaddon";
import Panel from "primevue/panel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { FilterMatchMode } from "primevue/api";
import Pivot from "@/widgets/pivot/ui/Pivot.vue";
import MultiSelect from "primevue/multiselect";
import { formatComma } from "@/shared/lib/formatters";
import { getValuesArray } from "@/shared/lib/utils";

const store = useStore();

const data = computed(() => {
  return store.getters.getData.domainTable;
});

const newFilters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  CDM_TABLE_NAME: { value: null, matchMode: FilterMatchMode.IN },
  CDM_FIELD_NAME: { value: null, matchMode: FilterMatchMode.IN },
});

const cdmTableOptions = computed(() => {
  return getValuesArray(data.value, "CDM_TABLE_NAME", true);
});
const cdmFieldOptions = computed(() => {
  return getValuesArray(data.value, "CDM_FIELD_NAME", true);
});
</script>

<style scoped>
td {
  max-width: 400px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

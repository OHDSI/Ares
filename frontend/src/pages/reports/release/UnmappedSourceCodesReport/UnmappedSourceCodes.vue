<template>
  <div class="flex flex-col gap-5">
    <Panel :header="$t('reports.release.unmapped.title')">
      <DataTable
        :striped-rows="store.getters.getSettings.strippedRows"
        removable-sort
        filterDisplay="row"
        size="small"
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
        :value="filteredRecords"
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
          :header="$t('reports.release.unmapped.cdmField')"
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
              :placeholder="$t('reports.release.unmapped.selectCdmField')"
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
          :header="$t('reports.release.unmapped.cdmTable')"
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
              :placeholder="$t('reports.release.unmapped.selectCdmTable')"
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
          :header="$t('reports.release.unmapped.sourceValue')"
          field="SOURCE_VALUE"
        >
        </Column>
        <Column
          :pt="{ headerContent: 'justify-end' }"
          sortable
          :header="$t('reports.release.unmapped.records')"
          field="RECORD_COUNT"
        >
          <template #body="slotProps">
            <div class="flex justify-end">
              <span>
                {{
                  slotProps.data.RECORD_COUNT
                    ? formatComma(slotProps.data.RECORD_COUNT)
                    : $t("reports.release.shared.noData")
                }}</span
              >
            </div>
          </template>
        </Column>
      </DataTable>
      <template #footer>
        <div class="flex flex-row gap-2">
          <ChartActionIcon
            v-if="
              store.getters.getQueryIndex &&
              store.getters.getQueryIndex.TEMPORAL_CHARACTERIZATION
            "
            :icon="mdiHelpCircle"
            :tooltip="$t('reports.release.unmapped.help')"
            @iconClicked="
              openNewTab(
                links.getSqlQueryLink(
                  store.getters.getQueryIndex.TEMPORAL_CHARACTERIZATION[0],
                ),
              )
            "
          />
        </div>
      </template>
    </Panel>
    <Panel :header="$t('reports.release.shared.pivotTable')">
      <Pivot
        :data="store.getters.getData.domainTable"
        :attributes="[
          'CDM_TABLE_NAME',
          'CDM_FIELD_NAME',
          'SOURCE_VALUE',
          'RECORD_COUNT',
        ]"
        :aggregate-attrs="['RECORD_COUNT']"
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
import { mdiHelpCircle } from "@mdi/js";
import { links } from "@/shared/config/links";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Pivot from "@/widgets/pivot/ui/Pivot.vue";
import MultiSelect from "primevue/multiselect";
import { formatComma } from "@/shared/lib/formatters";
import { getValuesArray, openNewTab } from "@/shared/lib/utils";

const store = useStore();

const filters = ref({});
const newFilters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  CDM_TABLE_NAME: { value: null, matchMode: FilterMatchMode.IN },
  CDM_FIELD_NAME: { value: null, matchMode: FilterMatchMode.IN },
});

const cdmTableOptions = computed(() => {
  return getValuesArray(filteredRecords.value, "CDM_TABLE_NAME", true);
});
const cdmFieldOptions = computed(() => {
  return getValuesArray(filteredRecords.value, "CDM_FIELD_NAME", true);
});

const filteredRecords = computed(function () {
  return store.getters.getData.domainTable.filter((d) => {
    return Object.keys(filters.value).every((f) => {
      return (
        filters.value[f as keyof typeof filters].length < 1 ||
        filters.value[f].includes(d[f])
      );
    });
  });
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

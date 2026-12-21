<template>
  <div class="flex flex-col gap-10">
    <Panel :header="$t('reports.release.location.title')">
      <DataTable
        :striped-rows="store.getters.getSettings.strippedRows"
        removable-sort
        size="small"
        paginator
        :currentPageReportTemplate="
          $t('common.pageReport', {
            first: '{first}',
            last: '{last}',
            totalRecords: '{totalRecords}',
          })
        "
        paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
        :value="data"
        :rows="5"
        :rowsPerPageOptions="[5, 10, 20, 50]"
      >
        <Column
          sortable
          :header="$t('reports.release.location.locationId')"
          field="LOCATION_ID"
        >
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          sortable
          :header="$t('reports.release.location.locationName')"
          field="LOCATION_NAME"
        >
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          sortable
          :header="$t('reports.release.shared.numberOfPeople')"
          field="COUNT_PERSONS"
        >
          <template #body="slotProps">
            {{
              parseInt(slotProps.data.COUNT_PERSONS) &&
              !isNaN(parseInt(slotProps.data.COUNT_PERSONS))
                ? formatComma(slotProps.data.COUNT_PERSONS)
                : $t("reports.release.shared.noData")
            }}
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          sortable
          :header="$t('reports.release.location.percentPersons')"
          field="PERCENT_PERSONS"
        >
          <template #body="slotProps">
            <div>{{ (slotProps.data.PERCENT_PERSONS * 100).toFixed(2) }} %</div>
          </template>
        </Column>
      </DataTable>
    </Panel>
  </div>
</template>

<script setup lang="ts">
import Panel from "primevue/panel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useStore } from "vuex";
import { computed } from "vue";
import { LOCATION } from "@/shared/config/files";
import { formatComma } from "@/shared/lib/formatters";

const store = useStore();

const data = computed(() => {
  return store.getters.getData[LOCATION];
});
</script>

<style scoped></style>

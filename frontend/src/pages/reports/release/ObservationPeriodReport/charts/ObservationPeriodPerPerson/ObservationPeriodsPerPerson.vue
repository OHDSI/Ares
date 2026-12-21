<template>
  <Panel
    :header="
      $t('reports.release.observationPeriod.observationPeriodsPerPerson')
    "
  >
    <DataTable
      :striped-rows="store.getters.getSettings.strippedRows"
      removable-sort
      size="small"
      :value="store.getters.getData.personPeriods"
      paginator
      :currentPageReportTemplate="
        $t('common.pageReport', {
          first: '{first}',
          last: '{last}',
          totalRecords: '{totalRecords}',
        })
      "
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
      :rows="5"
      :rowsPerPageOptions="[5, 10, 20, 50]"
    >
      <Column
        sortable
        field="CONCEPT_NAME"
        :header="
          $t('reports.release.observationPeriod.numberOfObservationPeriods')
        "
      ></Column>
      <Column
        sortable
        field="COUNT_VALUE"
        :header="$t('common.numberOfPeople')"
      >
        <template #body="slotProps">
          {{ formatComma(slotProps.data.COUNT_VALUE) }}
        </template>
      </Column>
      <Column
        sortable
        field="PERCENT_PEOPLE"
        :header="$t('reports.release.observationPeriod.pctOfPeople')"
      >
        <template #body="slotProps">
          {{ slotProps.data.PERCENT_PEOPLE }}%
        </template>
      </Column>
    </DataTable>

    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.OBSERVATION_PERIOD
                  .PERSON_PERIODS_DATA[0],
              ),
            )
          "
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import { links } from "@/shared/config/links";
import { useStore } from "vuex";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Panel from "primevue/panel";
import { mdiCodeBraces } from "@mdi/js";
import { formatComma } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();
</script>

<style scoped></style>

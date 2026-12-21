<template>
  <Panel :header="$t('reports.release.metadata.title')">
    <div class="p-5" v-if="store.getters.getData.metadataData" fluid>
      <DataTable
        :striped-rows="store.getters.getSettings.strippedRows"
        size="small"
        :value="store.getters.getData.metadataData"
        paginator
        :currentPageReportTemplate="
          $t('common.pageReport', {
            first: '{first}',
            last: '{last}',
            totalRecords: '{totalRecords}',
          })
        "
        paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
      >
        <Column
          field="METADATA_CONCEPT_ID"
          :header="$t('common.columnNames.METADATA_CONCEPT_ID')"
        >
        </Column>
        <Column field="NAME" :header="$t('common.columnNames.NAME')"> </Column>
        <Column
          field="VALUE_AS_STRING"
          :header="$t('common.columnNames.VALUE_AS_STRING')"
        >
        </Column>
        <Column
          field="VALUE_AS_CONCEPT_ID"
          :header="$t('common.columnNames.VALUE_AS_CONCEPT_ID')"
        >
        </Column>
        <Column
          field="METADATA_DATE"
          :header="$t('common.columnNames.METADATA_DATE')"
        >
        </Column>
        <Column
          field="METADATA_DATETIME"
          :header="$t('common.columnNames.METADATA_DATETIME')"
        >
        </Column>
      </DataTable>
    </div>
    <template #footer
      ><div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.metadata.help')"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(store.getters.getQueryIndex.METADATA[0]),
            )
          "
        /></div
    ></template>
  </Panel>
</template>

<script setup lang="ts">
import { links } from "@/shared/config/links";

import { useStore } from "vuex";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();
</script>

<style scoped></style>

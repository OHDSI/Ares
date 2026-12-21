<template>
  <Panel :header="$t('reports.release.domainDensity.recordsPerPersonTitle')">
    <template #icons>
      <ChartHeader
        :title="$t('reports.release.domainDensity.recordsPerPersonTitle')"
        :notes-count="notes.length"
        :annotations-count="annotations.length"
        @annotations-mode-toggled="toggleAnnotationsMode"
        @notes-mode-toggled="toggleNotesMode"
        table-toggle
        @table-toggled="toggleTable"
      />
    </template>
    <Echarts
      :id="reportId"
      :data="data"
      :chart-spec="getEChartsOptionDomainRecordsPerPerson"
      :annotations="annotations"
      :annotation-mode="annotationsMode"
    />
    <CollapseTransition>
      <div v-if="showTable" class="p-4">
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
          <Column sortable :header="$t('common.date')" field="date"> </Column>
          <Column sortable :header="$t('common.domain')" field="domain">
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.records')"
            field="records"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.records
                    ? formatComma(slotProps.data.records)
                    : $t("reports.release.shared.noData")
                }}
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>
    <NotesPanel v-if="notesMode" :notes="notes" />
    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.DATA_DENSITY.DATADENSITY_TOTAL[0],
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
import { computed, ref } from "vue";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import ChartHeader from "@/widgets/echarts/chartHeader";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCodeBraces } from "@mdi/js";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionDomainRecordsPerPerson from "@/pages/reports/release/DomainDensity/charts/DomainRecordsPerPerson/domainRecordsPerPerson";
import { formatComma } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();

const reportId = "viz-recordsperperson";

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const { annotations, notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.domainRecords;
});
</script>

<style scoped></style>

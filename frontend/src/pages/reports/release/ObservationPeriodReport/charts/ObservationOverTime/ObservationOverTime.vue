<template>
  <Panel
    :header="$t('reports.release.observationPeriod.observationOverTime')"
    :loading="!store.getters.getData"
  >
    <template #icons>
      <ChartHeader
        :title="$t('reports.release.observationPeriod.observationOverTime')"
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
      :annotations="annotations"
      :data="data"
      :annotation-mode="annotationsMode"
      :chart-spec="getEChartsOptionObservationByMonth"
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
          <Column sortable :header="$t('common.columnNames.DATE')" field="DATE">
            <template #body="slotProps">
              <div>
                {{
                  slotProps.data.DATE
                    ? slotProps.data.DATE.toLocaleDateString(formatLocale)
                    : $t("reports.release.observationPeriod.noDataLowercase")
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.release.observationPeriod.numOfPeople')"
            field="COUNT_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.COUNT_VALUE
                    ? formatComma(slotProps.data.COUNT_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>

          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.release.observationPeriod.pctOfPopulation')"
            field="PERCENT_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.PERCENT_VALUE
                    ? formatPercent(slotProps.data.PERCENT_VALUE)
                    : 0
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
                store.getters.getQueryIndex.OBSERVATION_PERIOD
                  .OBSERVED_BY_MONTH[0],
              ),
            )
          "
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import { formatLocale } from "@/shared/i18n";
import { links } from "@/shared/config/links";
import { useStore } from "vuex";
import * as listeners from "@/pages/model/lib/listeners";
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
import getEChartsOptionObservationByMonth from "@/pages/reports/release/ObservationPeriodReport/charts/ObservationOverTime/observationByMonth";
import { formatComma, formatPercent } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();

const reportId = "viz-observationbymonth";

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const { annotations, notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.observationPeriodData.OBSERVED_BY_MONTH;
});
</script>

<style scoped></style>

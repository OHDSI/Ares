<template>
  <Panel
    :header="$t('reports.source.historicalByCategory.title')"
    elevation="2"
    class="ma-4"
  >
    <template #icons>
      <ChartHeader
        :title="$t('reports.source.historicalByCategory.title')"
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
      :chart-spec="getEChartsDataQualityResultsByCategory"
      :annotations="annotations"
      :annotation-mode="annotationsMode"
    />
    <CollapseTransition>
      <div v-if="showTable" class="p-4">
        <DataTable
          :striped-rows="store.getters.getSettings.strippedRows"
          size="small"
          :value="data"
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
          <Column field="cdm_release_date" :header="$t('common.releaseDate')">
            <template #body="slotProps">
              <router-link
                class="text-blue-400 hover:underline"
                :to="{
                  name: 'dataQuality',
                  query: { tab: 'overview' },
                  params: {
                    cdm: route.params.cdm,
                    release: slotProps.data.cdm_release_date.replaceAll(
                      '-',
                      '',
                    ),
                  },
                }"
                :title="slotProps.data.cdm_release_date"
                >{{ slotProps.data.cdm_release_date }}
              </router-link>
            </template>
          </Column>
          <Column
            field="category"
            :header="$t('reports.source.historicalByCategory.checkCategory')"
          >
          </Column>
          <Column
            field="dqd_execution_date"
            :header="$t('reports.source.shared.dqdExecutionDate')"
          >
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.source.shared.checksFailed')"
            field="count_value"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.count_value
                    ? formatComma(slotProps.data.count_value)
                    : $t("reports.source.shared.noData")
                }}
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>
    <NotesPanel v-if="notesMode" :notes="notes" />
  </Panel>
</template>

<script setup lang="ts">
import { QUALITY_INDEX } from "@/shared/config/files";
import { useStore } from "vuex";
import { computed, ref } from "vue";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import ChartHeader from "@/widgets/echarts/chartHeader";
import Panel from "primevue/panel";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import { useRoute } from "vue-router";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsDataQualityResultsByCategory from "@/pages/reports/source/DataQualityHistory/charts/HistoricalDataQualityByCategory/dataQualityCategory";
import { formatComma } from "@/shared/lib/formatters";

const store = useStore();

//todo: x axis label not fully visible

const route = useRoute();

const reportId = "viz-sourcedataqualityresultsbycategory";

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const { annotations, notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData[QUALITY_INDEX].dataQualityRecordsStratified;
});
</script>

<style scoped></style>

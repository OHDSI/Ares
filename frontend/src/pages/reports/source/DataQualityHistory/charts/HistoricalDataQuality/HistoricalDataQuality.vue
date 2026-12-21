<template>
  <Panel
    :header="$t('reports.source.historicalDataQuality.title')"
    v-if="store.getters.explorerLoaded"
    id="network-data-quality-overview"
  >
    <template #icons>
      <ChartHeader
        :title="$t('reports.source.historicalDataQuality.title')"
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
      :chart-spec="getEChartsDataQualityResults"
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
            field="vocabulary_version"
            :header="$t('reports.source.historicalDataQuality.vocabulary')"
          >
          </Column>
          <Column
            field="end_timestamp"
            :header="$t('reports.source.historicalDataQuality.dqExecutionDate')"
          >
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            field="count_passed"
            :header="$t('reports.source.historicalDataQuality.passed')"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                <span> {{ slotProps.data.count_passed }}</span>
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            field="count_failed"
            :header="$t('reports.source.historicalDataQuality.failed')"
          >
            <template #body="slotProps">
              <router-link
                class="text-blue-400 hover:underline"
                :to="{
                  name: 'dataQuality',
                  query: { tab: 'results', FAILED: 'FAIL' },
                  params: {
                    cdm: route.params.cdm,
                    release: slotProps.data.cdm_release_date.replaceAll(
                      '-',
                      '',
                    ),
                  },
                }"
                :title="slotProps.data.count_failed"
                ><span class="flex justify-end">{{
                  slotProps.data.count_failed
                }}</span>
              </router-link>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            field="count_total"
            :header="$t('reports.source.historicalDataQuality.total')"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                <span> {{ slotProps.data.count_total }}</span>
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
import { useRoute } from "vue-router";
import { computed, ref } from "vue";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import _ from "lodash";
import ChartHeader from "@/widgets/echarts/chartHeader";
import Panel from "primevue/panel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsDataQualityResults from "@/pages/reports/source/DataQualityHistory/charts/HistoricalDataQuality/historicalDataQuality";

const store = useStore();
const route = useRoute();
const reportId = "viz-dataqualityresults";

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const { annotations, notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData[QUALITY_INDEX].dataQualityRecords;
});
</script>

<style scoped></style>

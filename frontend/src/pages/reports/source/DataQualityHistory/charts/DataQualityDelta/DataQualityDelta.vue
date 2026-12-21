<template>
  <Panel
    :header="$t('reports.source.dataQualityDelta.title')"
    elevation="2"
    class="ma-4"
  >
    <template #icons>
      <ChartHeader
        :title="$t('reports.source.historicalByCategory.title')"
        table-toggle
        @table-toggled="toggleTable"
      />
    </template>
    <Echarts
      :id="reportId"
      :data="data"
      :chart-spec="getEChartsDataQualityDelta"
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
          <Column field="release" :header="$t('common.release')"> </Column>
          <Column
            field="NEW"
            :header="$t('reports.source.dataQualityDelta.new')"
          >
          </Column>
          <Column
            field="EXISTING"
            :header="$t('reports.source.dataQualityDelta.existing')"
          >
          </Column>
          <Column
            field="RESOLVED"
            :header="$t('reports.source.dataQualityDelta.resolved')"
          >
          </Column>
          <Column
            field="STABLE"
            :header="$t('reports.source.dataQualityDelta.stable')"
          >
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>
    <NotesPanel v-if="notesMode" :notes="notes" />
  </Panel>
</template>

<script setup lang="ts">
import { QUALITY_DELTA } from "@/shared/config/files";
import { useStore } from "vuex";
import { computed, ref } from "vue";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import ChartHeader from "@/widgets/echarts/chartHeader";
import Panel from "primevue/panel";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsDataQualityDelta from "@/pages/reports/source/DataQualityHistory/charts/DataQualityDelta/dataQualityDelta";

const store = useStore();

const reportId = "viz-sourcedataqualitydelta";

const { notesMode } = useAnnotationControls();

const { notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData[QUALITY_DELTA] || [];
});
</script>

<style scoped></style>

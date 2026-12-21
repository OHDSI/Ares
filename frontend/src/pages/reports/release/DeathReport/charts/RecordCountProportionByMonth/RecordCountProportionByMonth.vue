<template>
  <Panel :header="$t('reports.release.death.recordCountProportionByMonth')">
    <template #icons>
      <ChartHeader
        :title="$t('reports.release.death.recordCountProportionByMonth')"
        :notes-count="notes.length"
        :annotations-count="annotations.length"
        @annotations-mode-toggled="toggleAnnotationsMode"
        @notes-mode-toggled="toggleNotesMode"
        table-toggle
        @table-toggled="toggleTable"
      />
    </template>
    <Echarts
      id="viz-deathrecordproportionbymonth"
      :data="data"
      :chart-spec="getEChartsOptionProportionByMonth"
      :annotation-mode="annotationsMode"
      :annotations="annotations"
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
          <Column
            sortable
            :header="$t('reports.release.death.month')"
            field="X_CALENDAR_MONTH"
          >
          </Column>

          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.release.death.recordProportionPer1000Column')"
            field="Y_PREVALENCE_1000PP"
          >
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>
    <NotesPanel v-if="notesMode" :notes="notes" />
    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.death.rpp1000Help')"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex[route.name.toUpperCase()]
                  .PREVALENCE_BY_MONTH[0],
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
import { useRoute } from "vue-router";
import * as listeners from "@/pages/model/lib/listeners";
import { computed, ref } from "vue";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import _ from "lodash";
import ChartHeader from "@/widgets/echarts/chartHeader";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionProportionByMonth from "@/pages/reports/release/DeathReport/charts/RecordCountProportionByMonth/recordCountProportionByMonth";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();
const route = useRoute();

const reportId = "viz-deathrecordproportionbymonth";

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const { annotations, notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.PREVALENCE_BY_MONTH;
});
</script>

<style scoped></style>

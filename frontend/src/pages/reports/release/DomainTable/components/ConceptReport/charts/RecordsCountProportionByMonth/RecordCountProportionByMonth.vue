<template>
  <Panel
    :header="$t('reports.release.domainTable.recordCountProportionByMonth')"
  >
    <template #icons>
      <ChartHeader
        :title="$t('reports.release.domainTable.recordCountProportionByMonth')"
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
      :annotations="annotations"
      :annotation-mode="annotationsMode"
      :chart-spec="getEChartsOptionProportionByMonth"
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
          <Column sortable :header="$t('common.date')" field="date">
            <template #body="slotProps">
              <div>
                {{
                  slotProps.data.X_CALENDAR_MONTH
                    ? slotProps.data.X_CALENDAR_MONTH
                    : $t("reports.release.domainTable.noDataLowercase")
                }}
              </div>
            </template>
          </Column>

          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.RPP1000')"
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
          :tooltip="$t('reports.release.domainTable.rpp1000Help')"
        />
        <ChartActionIcon
          v-if="store.getters.getData.isNotStationary"
          :icon="mdiClockAlert"
          :tooltip="$t('reports.release.domainTable.nonStationary')"
        />
        <ChartActionIcon
          v-if="store.getters.getData.isNotStationary"
          :icon="mdiClockAlert"
          :tooltip="store.getters.getData.seasonalityComment"
          @iconClicked="openNewTab(links.getCastorLink())"
        />
        <ChartActionIcon
          :icon="mdiDatabaseClock"
          :tooltip="$t('reports.release.domainTable.reviewAcrossReleases')"
          @iconClicked="router.push(getSourceConceptReportLink())"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex[route.params.domain.toUpperCase()]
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
import { useRoute, useRouter } from "vue-router";
import { computed, ref } from "vue";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import ChartHeader from "@/widgets/echarts/chartHeader";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import {
  mdiClockAlert,
  mdiCodeBraces,
  mdiDatabaseClock,
  mdiHelpCircle,
} from "@mdi/js";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import getEChartsOptionProportionByMonth from "./recordCountProportionByMonth";
import Echarts from "@/widgets/echarts/echarts";
import { openNewTab } from "@/shared/lib/utils";
const store = useStore();
const route = useRoute();
const router = useRouter();

const reportId = "viz-recordproportionbymonth";

const getSourceConceptReportLink = function () {
  return {
    name: "sourceConceptOverlay",
    params: {
      domain: route.params.domain,
      concept: route.params.concept,
    },
  };
};

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const { annotations, notes } = useAnnotations(reportId);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.conceptData.PREVALENCE_BY_MONTH;
});
</script>

<style scoped></style>

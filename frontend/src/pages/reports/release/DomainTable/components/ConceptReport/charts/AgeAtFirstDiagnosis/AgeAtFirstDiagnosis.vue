<template>
  <Panel
    :header="$t('reports.release.domainTable.ageAtFirstDiagnosis')"
    v-if="data"
  >
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      id="viz-ageatfirstdiagnosis"
      :data="data"
      :chart-spec="getEChartsOptionAgeAtFirstDiagnosis"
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
          <Column sortable :header="$t('common.sex')" field="CATEGORY">
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.MIN_VALUE')"
            field="MIN_VALUE"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P10_VALUE')"
            field="P10_VALUE"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P25_VALUE')"
            field="P25_VALUE"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.MEDIAN_VALUE')"
            field="MEDIAN_VALUE"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P75_VALUE')"
            field="P75_VALUE"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P90_VALUE')"
            field="P90_VALUE"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.MAX_VALUE')"
            field="MAX_VALUE"
          >
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>

    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.domainTable.rpp1000Help')"
        />
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.domainTable.learnToInterpretPlot')"
          @iconClicked="openNewTab(links.getAresDocsLink())"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex[route.params.domain.toUpperCase()]
                  .AGE_AT_FIRST_DIAGNOSIS[0],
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
import ChartHeader from "@/widgets/echarts/chartHeader";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import { computed, ref } from "vue";
import { openNewTab } from "@/shared/lib/utils";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionAgeAtFirstDiagnosis from "@/pages/reports/release/DomainTable/components/ConceptReport/charts/AgeAtFirstDiagnosis/ageAtFirstDiagnosis";

const store = useStore();
const route = useRoute();

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.conceptData.AGE_AT_FIRST_DIAGNOSIS;
});
</script>

<style scoped></style>

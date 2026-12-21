<template>
  <Panel :header="$t('reports.network.drilldown.ageAtFirstDiagnosis')">
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      id="viz-ageatfirstdiagnosis"
      :data="data"
      :chart-spec="getEChartsOptionAgeAtFirstDiagnosisFaceted"
      :height="totalHeight"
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
          <Column sortable :header="$t('common.source')" field="SOURCE">
          </Column>
          <Column sortable :header="$t('common.sex')" field="CATEGORY">
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.MIN_VALUE')"
            field="MIN_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.MIN_VALUE
                    ? formatComma(slotProps.data.MIN_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P10_VALUE')"
            field="P10_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.P10_VALUE
                    ? formatComma(slotProps.data.P10_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P25_VALUE')"
            field="P25_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.P25_VALUE
                    ? formatComma(slotProps.data.P25_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.MEDIAN_VALUE')"
            field="MEDIAN_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.MEDIAN_VALUE
                    ? formatComma(slotProps.data.MEDIAN_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P75_VALUE')"
            field="P75_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.P75_VALUE
                    ? formatComma(slotProps.data.P75_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.P90_VALUE')"
            field="P90_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.P90_VALUE
                    ? formatComma(slotProps.data.P90_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.MAX_VALUE')"
            field="MAX_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.MAX_VALUE
                    ? formatComma(slotProps.data.MAX_VALUE)
                    : 0
                }}
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>

    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.network.drilldown.rpp1000Help')"
        />
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.network.drilldown.learnInterpretPlot')"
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
import ChartActionIcon from "@/shared/ui/toggleIcon";
import { DistributionType } from "@/processes/exploreReports/model/interfaces/reportTypes/DistributionType";
import Panel from "primevue/panel";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { computed, ref } from "vue";
import ChartHeader from "@/widgets/echarts/chartHeader";
import { getValuesArray, openNewTab } from "@/shared/lib/utils";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionAgeAtFirstDiagnosisFaceted from "@/pages/reports/network/NetworkComparisonTool/conceptDrilldown/charts/ageAtFirstDiagnosis/ageAtFirstDiagnosis";
import { formatComma } from "@/shared/lib/formatters";
const store = useStore();
const route = useRoute();

interface Props {
  data: DistributionType[];
}

const props = defineProps<Props>();

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return props.data;
});

const sources = getValuesArray(data.value, "SOURCE", true);

const facetCount = sources.length;
const perFacetHeight = 130;

const totalHeight = `${facetCount * perFacetHeight}px`;
</script>

<style scoped></style>

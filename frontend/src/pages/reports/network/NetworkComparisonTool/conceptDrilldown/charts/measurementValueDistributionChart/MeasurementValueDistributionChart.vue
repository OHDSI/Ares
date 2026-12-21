<template>
  <Panel
    :header="$t('reports.network.drilldown.measurementValueDistributions')"
  >
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <div class="pa-4">
      <MultiSelect
        v-model="selectedMeasurementUnits"
        class="mr-13"
        :options="getMeasurementUnits"
        variant="outlined"
        hide-selected
        closable-chips
        chips
        :label="$t('reports.network.drilldown.filterUnits')"
        multiple
      ></MultiSelect>
    </div>
    <Echarts
      id="viz-networkmeasurementvaluedistribution"
      :data="
        getSelectedMeasurementUnitsChart ? getSelectedMeasurementUnitsChart : []
      "
      :chart-spec="getEChartsOptionMeasurementDistributionFaceted"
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
          :value="
            getSelectedMeasurementUnitsTable
              ? getSelectedMeasurementUnitsTable
              : []
          "
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20, 50]"
        >
          <Column
            sortable
            :header="$t('common.source')"
            field="SOURCE"
          ></Column>
          <Column
            sortable
            :header="$t('reports.network.drilldown.unit')"
            field="CATEGORY"
          ></Column>
          <Column
            sortable
            :header="$t('reports.network.drilldown.unitConceptId')"
            field="UNIT_CONCEPT_ID"
          ></Column>
          <Column
            sortable
            :header="$t('common.release')"
            field="RELEASE"
          ></Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.network.drilldown.countValue')"
            field="UNIT_COUNT"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.UNIT_COUNT
                    ? formatComma(slotProps.data.UNIT_COUNT)
                    : 0
                }}
              </div>
            </template>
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
                store.getters.getQueryIndex.MEASUREMENT
                  .MEASUREMENT_VALUE_DISTRIBUTION[0],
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
import { computed, ref, Ref } from "vue";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import { DistributionType } from "@/processes/exploreReports/model/interfaces/reportTypes/DistributionType";
import Panel from "primevue/panel";
import MultiSelect from "primevue/multiselect";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import ChartHeader from "@/widgets/echarts/chartHeader";
import { getValuesArray, openNewTab } from "@/shared/lib/utils";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionMeasurementDistributionFaceted from "@/pages/reports/network/NetworkComparisonTool/conceptDrilldown/charts/measurementValueDistributionChart/measurementValueDistribution";
import { formatComma } from "@/shared/lib/formatters";

const store = useStore();

interface Props {
  data: { chart: DistributionType[]; table: DistributionType[] };
}

const props = defineProps<Props>();

const getMeasurementUnits = computed(function () {
  return [...new Set(props.data.chart.map((value) => value.CATEGORY))];
});

const selectedMeasurementUnits: Ref<string[]> = ref([]);

const getSelectedMeasurementUnitsChart = computed(function () {
  return selectedMeasurementUnits.value.length
    ? props.data.chart.filter((value) =>
        selectedMeasurementUnits.value.includes(value.CATEGORY),
      )
    : props.data.chart;
});

const getSelectedMeasurementUnitsTable = computed(function () {
  return selectedMeasurementUnits.value.length
    ? props.data.table.filter((value) =>
        selectedMeasurementUnits.value.includes(value.CATEGORY),
      )
    : props.data.table;
});

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const sources = getValuesArray(props.data.chart, "SOURCE", true);

const facetCount = sources.length;
const perFacetHeight = 130;

const totalHeight = `${facetCount * perFacetHeight}px`;
</script>

<style scoped></style>

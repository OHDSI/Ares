<template>
  <Panel :header="domain">
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      :id="`viz-network-density-${domain}`"
      :data="rows"
      :chart-spec="chartSpec"
    />
    <CollapseTransition>
      <div v-if="showTable" class="p-4">
        <DataTable
          :striped-rows="store.getters.getSettings.strippedRows"
          removable-sort
          size="small"
          paginator
          currentPageReportTemplate="{first} to {last} of {totalRecords}"
          paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
          :value="rows"
          :rows="5"
          :rowsPerPageOptions="[5, 10, 20, 50]"
        >
          <Column sortable header="Date" field="date"> </Column>
          <Column sortable header="Data Source" field="cdm_source_abbreviation">
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            header="Records"
            field="records"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.records
                    ? formatComma(slotProps.data.records)
                    : "No data"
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
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          tooltip="View Export Query"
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
import ChartHeader from "@/widgets/echarts/chartHeader";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCodeBraces } from "@mdi/js";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import Echarts from "@/widgets/echarts/echarts";
import { makeDomainSourceChartSpec } from "@/pages/reports/network/NetworkDomainDensityReport/lib/domainDensity";
import { formatComma } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";

const props = defineProps<{
  domain: string;
  rows: any[];
  sourceColorMap: Record<string, string>;
  sourceLabelByKey: Record<string, string>;
}>();

const store = useStore();

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const chartSpec = computed(() =>
  makeDomainSourceChartSpec(props.sourceColorMap, props.sourceLabelByKey),
);
</script>

<style scoped></style>

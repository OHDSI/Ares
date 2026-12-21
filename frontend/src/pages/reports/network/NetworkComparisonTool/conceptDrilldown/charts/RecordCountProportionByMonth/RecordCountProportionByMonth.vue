<template>
  <Panel :header="$t('reports.network.drilldown.recordCountProportionByMonth')">
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      :id="reportId"
      :data="data"
      :chart-spec="getEChartsOptionRecordProportionByMonthNetwork"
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

          <Column sortable :header="$t('common.date')" field="date">
            <template #body="slotProps">
              <div>
                {{
                  slotProps.data.X_CALENDAR_MONTH
                    ? slotProps.data.X_CALENDAR_MONTH
                    : $t("reports.network.common.noDataLowercase")
                }}
              </div>
            </template>
          </Column>

          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.columnNames.RPP1000')"
            field="Y_PREVALENCE_1000PP"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.Y_PREVALENCE_1000PP
                    ? formatComma(slotProps.data.Y_PREVALENCE_1000PP)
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
import { useRoute } from "vue-router";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import Panel from "primevue/panel";
import ChartHeader from "@/widgets/echarts/chartHeader";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { computed, ref } from "vue";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionRecordProportionByMonthNetwork from "@/pages/reports/network/NetworkComparisonTool/conceptDrilldown/charts/RecordCountProportionByMonth/recordProportionByMonth";
import { formatComma } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";

interface Props {
  data: [];
}

const props = defineProps<Props>();

const store = useStore();
const route = useRoute();

const reportId = "viz-networkrecordproportionbymonth";

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return props.data;
});
</script>

<style scoped></style>

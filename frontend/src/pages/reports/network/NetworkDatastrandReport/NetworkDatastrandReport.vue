<template>
  <Panel :header="$t('reports.network.dataStrand.title')">
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      id="viz-datastrand"
      :data="data"
      :chart-spec="getEChartsNetworkDatastrand"
      :height="totalHeight"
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
          <Column
            field="cdm_source_abbreviation"
            :header="$t('common.dataSource')"
          >
          </Column>
          <Column field="domain" :header="$t('common.domain')"> </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.numberOfRecords')"
            field="count_records"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.count_records
                    ? formatComma(slotProps.data.count_records)
                    : $t("reports.network.common.noData")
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
          :tooltip="$t('reports.network.dataStrand.help')"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.DOMAIN_SUMMARY.RECORDS_BY_DOMAIN[0],
              ),
            )
          "
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { links } from "@/shared/config/links";
import { useStore } from "vuex";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import ChartHeader from "@/widgets/echarts/chartHeader";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsNetworkDatastrand from "@/pages/reports/network/NetworkDatastrandReport/networkDataStrand";
import { formatComma } from "@/shared/lib/formatters";
import { getValuesArray, openNewTab } from "@/shared/lib/utils";

const store = useStore();

const data = computed(() => store.getters.getData.dataStrandReport);

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const trellis = getValuesArray(data.value, "cdm_release_key", true);

const facetCount = trellis.length;
const perFacetHeight = 50;
const minHeight = 200;

const totalHeight = `${Math.max(facetCount * perFacetHeight, minHeight)}px`;
</script>

<style scoped>
.viz-container {
  width: 95%;
}
</style>

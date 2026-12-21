<template>
  <Panel
    :header="$t('reports.release.person.populationByEthnicity')"
    :loading="!store.getters.getData"
    elevation="2"
    class="ma-4"
  >
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>

    <Echarts
      id="viz-ethnicity"
      :data="data"
      :chart-spec="specEthnicityECharts"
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
          <Column sortable :header="$t('common.conceptId')" field="CONCEPT_ID">
          </Column>
          <Column
            sortable
            :header="$t('common.ethnicity')"
            field="CONCEPT_NAME"
          >
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('common.count')"
            field="COUNT_VALUE"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  slotProps.data.COUNT_VALUE
                    ? formatComma(slotProps.data.COUNT_VALUE)
                    : $t("reports.release.person.noData")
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
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.PERSON.ETHNICITY_DATA,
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
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCodeBraces } from "@mdi/js";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import ChartHeader from "@/widgets/echarts/chartHeader";
import { computed, ref } from "vue";
import Echarts from "@/widgets/echarts/echarts";
import specEthnicityECharts from "@/pages/reports/release/PersonReport/charts/PopulationByEthnicity/populationByEthnicity";
import { formatComma } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.personData.ETHNICITY_DATA;
});
</script>

<style scoped></style>

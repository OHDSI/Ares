<template>
  <Panel
    :header="$t('reports.release.domainTable.stratificationByDrugType')"
    v-if="showChart"
  >
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      id="viz-stratificationbydrugtype"
      :data="data"
      :chart-spec="getEChartsOptionSpecDrugTypeStratification"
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
            :header="$t('common.columnNames.CONCEPT_NAME')"
            field="CONCEPT_NAME"
          >
          </Column>
          <Column
            style="text-align: end"
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.release.domainTable.numRecords')"
            field="RECORD_COUNT"
          >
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
                store.getters.getQueryIndex.DOMAIN_SUMMARY
                  .DOMAIN_DRUG_STRATIFICATION,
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
import Panel from "primevue/panel";
import { mdiCodeBraces } from "@mdi/js";
import ChartHeader from "@/widgets/echarts/chartHeader";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import { computed, ref, onMounted } from "vue";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionSpecDrugTypeStratification from "@/pages/reports/release/DomainTable/components/DataStratificationByDrug/dataStratificationByDrug";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();
const route = useRoute();

const data = ref(null);

onMounted(() => {
  data.value = store.getters.getData.drugStratification;
});

const showTable = ref(false);
const showChart = computed(
  () => route.params.domain === "drug_exposure" && data.value,
);

function toggleTable(mode) {
  showTable.value = mode;
}
</script>

<style scoped></style>

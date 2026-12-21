<template>
  <Panel
    :header="$t('reports.release.domainTable.stratificationByVisit')"
    v-if="showChart"
  >
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <Echarts
      v-if="data"
      id="viz-stratificationbyvisit"
      :data="data"
      :chart-spec="getEChartsOptionSpecVisitStratification"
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
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.domainTable.stratificationByVisitHelp')"
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import { useStore } from "vuex";
import { useRoute } from "vue-router";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiHelpCircle } from "@mdi/js";
import ChartHeader from "@/widgets/echarts/chartHeader";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import { computed, ref, onMounted } from "vue";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionSpecVisitStratification from "@/pages/reports/release/DomainTable/components/DataStratificationByVisit/visitStratification";

const store = useStore();
const route = useRoute();

const showTable = ref(false);

const showChart = route.params.domain === "visit_occurrence";

function toggleTable(mode) {
  showTable.value = mode;
}

const data = ref(null);

onMounted(() => {
  data.value = store.getters.getData.domainStratification;
});
</script>

<style scoped></style>

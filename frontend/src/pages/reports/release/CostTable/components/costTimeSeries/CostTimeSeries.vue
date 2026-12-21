<template>
  <Panel
    :header="$t('reports.release.cost.timeSeriesTitle')"
    :loading="!store.getters.getData"
  >
    <template #icons>
      <div class="flex flex-row gap-1">
        <Dropdown
          option-label="label"
          option-value="value"
          v-model="selectedMetric"
          :options="items"
        />
        <ChartHeader
          :title="$t('reports.release.cost.populationByYearOfBirth')"
          :notes-count="notes.length"
          :annotations-count="annotations.length"
          @annotations-mode-toggled="toggleAnnotationsMode"
          @notes-mode-toggled="toggleNotesMode"
          table-toggle
          @table-toggled="toggleTable"
        />
      </div>
    </template>
    <Echarts
      v-if="data"
      :id="reportId"
      :data="renderedData"
      :chart-spec="getEChartsOptionCostTimeSeries"
      :annotation-mode="annotationsMode"
      :annotations="annotations"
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
          <Column sortable :header="$t('common.date')" field="MONTH_YEAR">
          </Column>
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.release.shared.numberOfPeople')"
            field="TOTAL_COST"
          >
            <template #body="slotProps">
              <div class="flex justify-end">
                {{
                  $t("reports.release.cost.amount", {
                    value: slotProps.data.TOTAL_COST
                      ? formatComma(slotProps.data.TOTAL_COST)
                      : $t("reports.release.shared.noData"),
                  })
                }}
              </div>
            </template>
          </Column>
        </DataTable>
      </div>
    </CollapseTransition>
    <NotesPanel v-if="notesMode" :notes="notes" />
    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.PERSON.BIRTH_YEAR_DATA,
              ),
            )
          "
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import NotesPanel from "@/widgets/notesPanel/ui/NotesPanel.vue";
import { links } from "@/shared/config/links";
import { useStore } from "vuex";
import Panel from "primevue/panel";
import { computed, onMounted } from "vue";
import ChartHeader from "@/widgets/echarts/chartHeader";
import { ref } from "vue";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import { mdiCodeBraces, mdiCog } from "@mdi/js";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import useAnnotations from "@/shared/lib/composables/useAnnotations";
import useAnnotationControls from "@/shared/lib/composables/useAnnotationControls";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionCostTimeSeries from "@/pages/reports/release/CostTable/components/costTimeSeries/costTimeSeries";
import Dropdown from "primevue/dropdown";
import { formatComma } from "@/shared/lib/formatters";
import { openNewTab } from "@/shared/lib/utils";
const { t } = useI18n();
const store = useStore();

const items = [
  {
    label: t("reports.release.cost.totalCost"),
    value: "TOTAL_COST",
  },
  {
    label: t("reports.release.cost.totalPaid"),
    value: "TOTAL_PAID",
  },
  { label: t("reports.release.cost.totalCharge"), value: "TOTAL_CHARGE" },
];

const selectedMetric = ref(null);

const reportId = "viz-costtime";

const { notesMode, annotationsMode, toggleNotesMode, toggleAnnotationsMode } =
  useAnnotationControls();

const renderedData = computed(() => {
  return data.value.map((val) => ({
    ...val,
    showedData: val[selectedMetric.value],
  }));
});

const { annotations, notes } = useAnnotations(reportId);
const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = ref(null);

onMounted(() => {
  data.value = store.getters.getData.timeSeries;

  const totals = data.value.reduce(
    (acc, curr) => {
      acc.TOTAL_COST += Number(curr.TOTAL_COST) || 0;
      acc.TOTAL_PAID += Number(curr.TOTAL_PAID) || 0;
      acc.TOTAL_CHARGE += Number(curr.TOTAL_CHARGE) || 0;
      return acc;
    },
    { TOTAL_COST: 0, TOTAL_PAID: 0, TOTAL_CHARGE: 0 },
  );

  const hasCostData = Object.entries(totals)
    .filter(([, val]) => val !== 0)
    .map(([key]) => key);

  selectedMetric.value = hasCostData[0];
});
</script>

<style scoped></style>

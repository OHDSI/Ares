<template>
  <Panel
    :header="$t('reports.release.domainTable.measurementValueDistributions')"
    v-if="store.getters.getData.conceptData.MEASUREMENT_VALUE_DISTRIBUTION"
  >
    <template #icons>
      <ChartHeader table-toggle @table-toggled="toggleTable" />
    </template>
    <MultiSelect
      v-model="selectedMeasurementUnits"
      class="mr-13 w-full"
      :options="getMeasurementUnits"
      multiple
      :placeholder="$t('reports.release.domainTable.filterUnits')"
      display="chip"
    ></MultiSelect>

    <Echarts
      id="viz-measurementvaluedistributionq"
      :data="getSelectedMeasurementUnits"
      :chart-spec="getEChartsOptionMeasurementDistribution"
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
          :value="store.getters.getData.measurementTable"
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20, 50]"
        >
          <template #empty>
            {{ $t("reports.release.domainTable.noConceptsFound") }}
          </template>
          <Column
            sortable
            :header="$t('reports.release.domainTable.unitType')"
            field="CATEGORY"
          ></Column>
          <Column
            sortable
            :header="$t('reports.release.domainTable.unitConceptId')"
            field="UNIT_CONCEPT_ID"
          ></Column>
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
          <Column
            :pt="{ headerContent: 'justify-end' }"
            sortable
            :header="$t('reports.release.domainTable.countValue')"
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
        </DataTable>
      </div>
    </CollapseTransition>

    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiCheckNetwork"
          :tooltip="
            $t('reports.release.domainTable.checkMeasurementAcrossNetwork')
          "
          @iconClicked="router.push(getNetworkConceptRoute())"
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
import { useRoute, useRouter } from "vue-router";
import { computed, ref, Ref } from "vue";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import { mdiCheckNetwork, mdiCodeBraces, mdiHelpCircle } from "@mdi/js";
import Column from "primevue/column";
import DataTable from "primevue/datatable";
import ChartHeader from "@/widgets/echarts/chartHeader";
import MultiSelect from "primevue/multiselect";
import { openNewTab } from "@/shared/lib/utils";
import Echarts from "@/widgets/echarts/echarts";
import getEChartsOptionMeasurementDistribution from "@/pages/reports/release/DomainTable/components/ConceptReport/charts/MeasurementValueDistribution/measurementValueDistribution";
import { formatComma } from "@/shared/lib/formatters";

const selectedMeasurementUnits: Ref<string[]> = ref([]);

const getMeasurementUnits = computed((): string[] => {
  if (store.getters.getData?.conceptData?.MEASUREMENT_VALUE_DISTRIBUTION) {
    return store.getters.getData.conceptData.MEASUREMENT_VALUE_DISTRIBUTION.map(
      (value) => value.CATEGORY,
    );
  } else {
    return [];
  }
});

const getSelectedMeasurementUnits = computed((): string[] => {
  if (store.getters.getData?.conceptData?.MEASUREMENT_VALUE_DISTRIBUTION) {
    return selectedMeasurementUnits.value.length
      ? store.getters.getData.conceptData.MEASUREMENT_VALUE_DISTRIBUTION.filter(
          (value) => selectedMeasurementUnits.value.includes(value.CATEGORY),
        )
      : store.getters.getData.conceptData.MEASUREMENT_VALUE_DISTRIBUTION;
  } else {
    return [];
  }
});

const getNetworkConceptRoute = function (): object {
  return {
    name: "networkConcept",
    params: {
      domain: route.params.domain,
      concept: route.params.concept,
    },
  };
};

const store = useStore();
const route = useRoute();
const router = useRouter();

const showTable = ref(false);

function toggleTable(mode) {
  showTable.value = mode;
}

const data = computed(() => {
  return store.getters.getData.conceptData.MEASUREMENTS_BY_TYPE;
});
</script>

<style scoped></style>

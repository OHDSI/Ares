<template>
  <Panel :header="openedDomain.split('_').join(' ')">
    <template #icons>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiCompareHorizontal"
          :tooltip="$t('reports.release.domainTable.compareAcrossNetwork')"
          @iconClicked="compareToOtherSources"
        />
        <ChartActionIcon
          :icon="mdiDatabase"
          :tooltip="
            issueCount > 0
              ? $t('reports.release.domainTable.dataQualityIssues')
              : ''
          "
          :count="issueCount"
          @iconClicked="navigateToDataQuality"
        />
      </div>
    </template>
    <div class="p-5">
      <DataTable
        v-if="domainTableData?.domainTable"
        :striped-rows="store.getters.getSettings.strippedRows"
        sortField="PERCENT_PERSONS"
        :sortOrder="-1"
        size="small"
        :value="domainTableData.domainTable"
        paginator
        :currentPageReportTemplate="
          $t('common.pageReport', {
            first: '{first}',
            last: '{last}',
            totalRecords: '{totalRecords}',
          })
        "
        paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
        v-model:filters="newFilters"
        :globalFilterFields="['CONCEPT_ID', 'CONCEPT_NAME', '']"
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        removable-sort
      >
        <template #header>
          <div class="flex flex-row gap-10">
            <InputGroup unstyled>
              <InputGroupAddon>
                <i class="pi pi-search"></i>
              </InputGroupAddon>
              <InputText
                class="rounded-r-lg"
                style="width: 45rem"
                unstyled
                @update:modelValue="debouncedSearch"
                :model-value="search"
                :placeholder="$t('common.searchInTable')"
              />
            </InputGroup>
            <ColumnSelector
              compact
              v-model="selectedHeaders"
              :options="getHeaders"
              @update:modelValue="updateSettings"
            />
          </div>
        </template>
        <Column
          :hidden="!selectedHeaders.includes('CONCEPT_ID')"
          field="CONCEPT_ID"
          :header="$t('reports.release.domainTable.conceptIdColumn')"
          sortable
        >
          <template #body="slotProps">
            <!--            <router-link-->
            <!--              class="text-blue-400 hover:underline"-->
            <!--              :to="getReportRoute(slotProps.data)"-->
            <!--              @click="openDrilldown(slotProps.data)"-->
            <!--              :title="slotProps.data.CONCEPT_ID"-->
            <!--              >{{ slotProps.data.CONCEPT_ID }}-->
            <!--            </router-link>-->
            <a class="cursor-pointer" @click="openDrilldown(slotProps.data)">{{
              slotProps.data.CONCEPT_ID
            }}</a>
          </template>
        </Column>
        <Column
          :hidden="!selectedHeaders.includes('CONCEPT_NAME')"
          field="CONCEPT_NAME"
          :header="$t('common.conceptName')"
          sortable
        >
          <template #body="slotProps">
            <!--            <router-link-->
            <!--              class="text-blue-400 hover:underline"-->
            <!--              :to="getReportRoute(slotProps.data)"-->
            <!--              @click="openDrilldown(slotProps.data)"-->
            <!--              :title="slotProps.data.CONCEPT_NAME"-->
            <!--              >{{ slotProps.data.CONCEPT_NAME }}-->
            <!--            </router-link>-->
            <a class="cursor-pointer" @click="openDrilldown(slotProps.data)">{{
              slotProps.data.CONCEPT_NAME
            }}</a>
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('NUM_PERSONS')"
          field="NUM_PERSONS"
          :header="$t('reports.release.domainTable.numPeople')"
          sortable
        >
          <template #body="slotProps">
            <div :class="getFontWeight(slotProps.data.PERCENT_PERSONS_NTILE)">
              {{ formatComma(slotProps.data.NUM_PERSONS) }}
            </div>
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('DIFF_NUM_PERSONS')"
          field="DIFF_NUM_PERSONS"
          :header="$t('reports.release.domainTable.deltaNumPerson')"
          sortable
        >
          <template #body="slotProps">
            <div>
              {{
                slotProps.data.DIFF_NUM_PERSONS
                  ? formatComma(slotProps.data.DIFF_NUM_PERSONS)
                  : $t("reports.release.domainTable.noData")
              }}
            </div>
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('PERCENT_PERSONS')"
          field="PERCENT_PERSONS"
          :header="$t('reports.release.domainTable.pctPeople')"
          sortable
        >
          <template #body="slotProps">
            <div :class="getFontWeight(slotProps.data.PERCENT_PERSONS_NTILE)">
              {{ (slotProps.data.PERCENT_PERSONS * 100).toFixed(2) }} %
            </div>
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('DIFF_PERCENT_PERSONS')"
          field="DIFF_PERCENT_PERSONS"
          :header="$t('reports.release.domainTable.deltaPctPeople')"
          sortable
        >
          <template #body="slotProps">
            <div
              :class="getFontWeight(slotProps.data.DIFF_PERCENT_PERSONS_NTILE)"
            >
              {{
                slotProps.data.DIFF_PERCENT_PERSONS
                  ? formatComma(slotProps.data.DIFF_PERCENT_PERSONS)
                  : $t("reports.release.domainTable.noDataCapitalized")
              }}
            </div>
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('RECORDS_PER_PERSON')"
          field="RECORDS_PER_PERSON"
          :header="$t('reports.release.domainTable.recordsPerPerson')"
          sortable
        >
          <template #body="slotProps">
            <div
              :class="getFontWeight(slotProps.data.RECORDS_PER_PERSON_NTILE)"
            >
              {{ slotProps.data.RECORDS_PER_PERSON }}
            </div>
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('DIFF_RECORDS_PER_PERSON')"
          field="DIFF_RECORDS_PER_PERSON"
          :header="$t('reports.release.domainTable.deltaRecordsPerPerson')"
          sortable
        >
          <template #body="slotProps">
            {{
              slotProps.data.DIFF_RECORDS_PER_PERSON
                ? slotProps.data.DIFF_RECORDS_PER_PERSON
                : $t("reports.release.domainTable.noData")
            }}
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('AVERAGE_DURATION')"
          field="AVERAGE_DURATION"
          :header="$t('reports.release.domainTable.avgDuration')"
          sortable
        >
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('PERCENT_MISSING_VALUES')"
          field="PERCENT_MISSING_VALUES"
          :header="$t('reports.release.domainTable.pctWithValues')"
          sortable
        >
          <template #body="slotProps">
            {{
              slotProps.data.PERCENT_MISSING_VALUES
                ? `${(
                    (1 - slotProps.data.PERCENT_MISSING_VALUES) *
                    100
                  ).toFixed(2)} %`
                : $t("reports.release.domainTable.noData")
            }}
          </template>
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('MEDIAN_VALUE')"
          field="MEDIAN_VALUE"
          :header="$t('reports.release.domainTable.medianEraLengthDays')"
          sortable
        >
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('P25_VALUE')"
          field="P25_VALUE"
          :header="$t('reports.release.domainTable.p25EraLengthDays')"
          sortable
        >
        </Column>
        <Column
          style="text-align: end"
          :pt="{ headerContent: 'justify-end' }"
          :hidden="!selectedHeaders.includes('P75_VALUE')"
          field="P75_VALUE"
          :header="$t('reports.release.domainTable.p75EraLengthDays')"
          sortable
        >
        </Column>
      </DataTable>
    </div>
    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.domainTable.summaryHelp')"
        />
        <ChartActionIcon
          :icon="mdiEye"
          :tooltip="$t('reports.release.domainTable.fontWeightHelp')"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.DOMAIN_SUMMARY[
                  route.params.domain.toUpperCase()
                ],
              ),
            )
          "
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { debounce } from "lodash";
import { DomainIssues } from "@/processes/exploreReports/model/interfaces/files/DomainIssues";
import { useStore } from "vuex";
import { useRoute, useRouter } from "vue-router";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import InputText from "primevue/inputtext";
import InputGroup from "primevue/inputgroup";
import InputGroupAddon from "primevue/inputgroupaddon";
import { FilterMatchMode } from "primevue/api";
import {
  mdiCodeBraces,
  mdiCompareHorizontal,
  mdiDatabase,
  mdiEye,
  mdiHelpCircle,
} from "@mdi/js";
import ColumnSelector from "@/shared/ui/columnSelector";
import { links } from "@/shared/config/links";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { formatComma } from "@/shared/lib/formatters";
import { useI18n } from "vue-i18n";
import { getFontWeight, openNewTab } from "@/shared/lib/utils";

const { t } = useI18n();
const store = useStore();
const route = useRoute();
const router = useRouter();

const openedDomain = computed(() => route.params.domain?.toUpperCase());
const search = ref("");

const compareToOtherSources = function () {
  const { cdm, domain, release } = route.params;
  router.push({
    name: "networkComparisonTool",
    query: {
      cdm,
      domain,
      release,
      report: "domain",
    },
  });
};

const newFilters = computed(() => ({
  global: { value: search.value, matchMode: FilterMatchMode.CONTAINS },
}));

const headers = ref({
  CONCEPT_ID: {
    label: t("reports.release.domainTable.conceptIdColumn"),
    sortable: true,
    key: "CONCEPT_ID",
    align: "start",
    show: true,
    domain: ["ALL"],
  },
  CONCEPT_NAME: {
    label: t("common.conceptName"),
    sortable: true,
    key: "CONCEPT_NAME",
    align: "start",
    show: true,
    domain: ["ALL"],
  },
  NUM_PERSONS: {
    label: t("reports.release.domainTable.numPeople"),
    sortable: true,
    key: "NUM_PERSONS",
    align: "end",
    show: false,
    domain: ["ALL"],
  },
  DIFF_NUM_PERSONS: {
    label: t("reports.release.domainTable.deltaNumPerson"),
    sortable: true,
    key: "DIFF_NUM_PERSONS",
    align: "end",
    show: false,
    domain: ["ALL"],
  },
  PERCENT_PERSONS: {
    label: t("reports.release.domainTable.pctPeople"),
    sortable: true,
    key: "PERCENT_PERSONS",
    align: "end",
    show: true,
    domain: ["ALL"],
  },
  DIFF_PERCENT_PERSONS: {
    label: t("reports.release.domainTable.deltaPctPeople"),
    sortable: true,
    key: "DIFF_PERCENT_PERSONS",
    align: "end",
    show: false,
    domain: ["ALL"],
  },
  RECORDS_PER_PERSON: {
    label: t("reports.release.domainTable.recordsPerPerson"),
    sortable: true,
    key: "RECORDS_PER_PERSON",
    align: "end",
    show: true,
    domain: ["ALL"],
  },
  DIFF_RECORDS_PER_PERSON: {
    label: t("reports.release.domainTable.deltaRecordsPerPerson"),
    sortable: true,
    key: "DIFF_RECORDS_PER_PERSON",
    align: "end",
    show: false,
    domain: ["ALL"],
  },
  AVERAGE_DURATION: {
    label: t("reports.release.domainTable.avgDuration"),
    sortable: true,
    key: "AVERAGE_DURATION",
    align: "end",
    domain: ["VISIT_OCCURRENCE", "VISIT_DETAIL"],
    show: true,
  },
  PERCENT_MISSING_VALUES: {
    label: t("reports.release.domainTable.pctWithValues"),
    sortable: true,
    key: "PERCENT_MISSING_VALUES",
    align: "end",
    domain: ["MEASUREMENT"],
    show: true,
  },
  MEDIAN_VALUE: {
    label: t("reports.release.domainTable.medianEraLengthDays"),
    sortable: true,
    key: "MEDIAN_VALUE",
    align: "end",
    domain: ["DRUG_ERA", "CONDITION_ERA"],
    show: true,
  },
  P25_VALUE: {
    label: t("reports.release.domainTable.p25EraLengthDays"),
    sortable: true,
    align: "end",
    key: "P25_VALUE",
    domain: ["DRUG_ERA", "CONDITION_ERA"],
    show: false,
  },
  P75_VALUE: {
    label: t("reports.release.domainTable.p75EraLengthDays"),
    sortable: true,
    align: "end",
    key: "P75_VALUE",
    domain: ["DRUG_ERA", "CONDITION_ERA"],
    show: false,
  },
});

const selectedHeaders = ref([]);

const domainTableData = ref(null);

const getHeaders = computed(() => {
  return Object.values(headers.value).filter(
    (value) =>
      value.domain.includes("ALL") || value.domain.includes(openedDomain.value),
  );
});

const debouncedSearch = debounce(function (data: string): void {
  search.value = data;
}, 300);

const domainIssue = computed(function (): DomainIssues | [] {
  if (domainTableData.value) {
    return domainTableData.value.domainIssues.find(
      (di) => di.cdm_table_name === route.params.domain,
    );
  } else {
    return [];
  }
});

const issueCount = computed(function (): number {
  return domainIssue.value?.count_failed || 0;
});
const emit = defineEmits(["openDrilldown"]);

// const getReportRoute = function (item) {
//   return {
//     // name: "domainTable",
//     params: { concept: item.CONCEPT_ID },
//   };
// };

function openDrilldown(item) {
  emit("openDrilldown", item);
}

const setDefaultSelectedHeaders = () => {
  const settings =
    store.getters.getSettings.columnSelection?.[route.name] || [];

  const defaultHeaders = settings.length
    ? settings.map((val) => ({ ...headers.value[val], show: true }))
    : Object.values(headers.value);

  selectedHeaders.value = defaultHeaders
    .filter(
      ({ domain, show }) =>
        show && (domain.includes("ALL") || domain.includes(openedDomain.value)),
    )
    .map(({ key }) => key);
};

onMounted(() => {
  domainTableData.value = store.getters.getData;
  setDefaultSelectedHeaders();
});

const path = computed(function () {
  return JSON.stringify({
    name: route.name,
    params: {
      cdm: route.params.cdm,
      release: route.params.release,
      domain: route.params.domain,
    },
  });
});

watch(path, () => {
  domainTableData.value = store.getters.getData;
  setDefaultSelectedHeaders();
});

const updateSettings = () => {
  const savedSelection =
    store.getters.getSettings.columnSelection?.[route.name] || [];
  const domain = route.params.domain;
  const valuesToRemove = savedSelection.filter(
    (columnName) =>
      !selectedHeaders.value.includes(columnName) &&
      (headers.value[columnName].domain.includes(domain) ||
        headers.value[columnName].domain.includes("ALL")),
  );
  const updatedSelection = savedSelection.filter(
    (columnName) => !valuesToRemove.includes(columnName),
  );

  const finalSelection = updatedSelection.concat(
    selectedHeaders.value.filter(
      (columnName) => !updatedSelection.includes(columnName),
    ),
  );

  store.dispatch(UPDATE_COLUMN_SELECTION, { [route.name]: finalSelection });
};

const navigateToDataQuality = function () {
  const { cdm, release } = route.params;
  router.push({
    name: "dataQuality",
    params: {
      cdm,
      release,
    },
    query: {
      tab: 2,
      cdmTableName: openedDomain.value,
      failed: "FAIL",
    },
  });
};
</script>

<style scoped>
.p-inputtext {
  width: 200%;
}
</style>

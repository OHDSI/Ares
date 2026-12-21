<template>
  <Panel
    toggleable
    :header="$t('reports.network.feasibility.requiredConcepts.title')"
    fluid
  >
    <DataTable
      :striped-rows="store.getters.getSettings.strippedRows"
      v-model:expandedRows="expanded"
      removable-sort
      size="small"
      :value="getSourcesOverview"
      :rows="10"
      :rowsPerPageOptions="[5, 10, 20, 50]"
    >
      <template #header>
        <div class="flex flex-row justify-end">
          <Button @click="dialog = !dialog" plain>
            <span class="uppercase font-light text-grey"
              >{{
                $t("reports.network.feasibility.requiredConcepts.addConcepts")
              }}
            </span></Button
          >
        </div>

        <ConceptSearchForm
          :added-concepts="addedConcepts"
          @close="close"
          @save="(item) => save(item)"
          @missing-concepts-changed="(item) => (missingConcepts = item)"
          :show="dialog"
          multi-selection
        />
      </template>
      <Column :header="$t('common.source')" field="cdm_name"> </Column>
      <Column
        sortable
        :header="$t('reports.network.feasibility.requiredConcepts.issues')"
        field="issues"
      >
      </Column>
      <Column
        :header="
          $t('reports.network.feasibility.requiredConcepts.timeSeriesIssues')
        "
        field="time_series_issues"
      ></Column>
      <Column
        sortable
        :header="
          $t('reports.network.feasibility.requiredConcepts.availableConcepts')
        "
        field="concepts.length"
      >
        <template #body="slotProps">
          {{
            `${slotProps.data.concepts.length}/${
              addedConceptsCount + missingConcepts
            }`
          }}
        </template>
      </Column>
      <Column
        :header="
          $t('reports.network.feasibility.requiredConcepts.minPopulation')
        "
        field="min_population"
      >
        <template #body="slotProps">
          {{
            formatComma(slotProps.data.min_population) ||
            $t("reports.network.common.noData")
          }}
        </template>
      </Column>
      <Column
        sortable
        :header="
          $t('reports.network.feasibility.requiredConcepts.maxPopulation')
        "
        field="max_population"
      >
        <template #body="slotProps">
          {{
            formatComma(slotProps.data.max_population) ||
            $t("reports.network.common.noData")
          }}
        </template>
      </Column>
      <Column style="width: 5rem" expander> </Column>
      <template #expansion="slotProps">
        <DataTable
          :striped-rows="store.getters.getSettings.strippedRows"
          removable-sort
          size="small"
          :value="slotProps.data.concepts"
          :rows="10"
          :rowsPerPageOptions="[5, 10, 20, 50]"
        >
          <Column :header="$t('common.conceptId')" field="concept_id"></Column>
          <Column
            sortable
            :header="$t('common.conceptName')"
            field="concept_name"
          >
          </Column>
          <Column sortable :header="$t('common.domain')" field="domain">
          </Column>
          <Column sortable :header="$t('common.population')" field="population">
            <template #body="slotProps">
              {{ formatComma(slotProps.data.population) }}
            </template>
          </Column>
          <Column
            sortable
            :header="$t('reports.network.feasibility.percent')"
            field="percentage"
          >
            <template #body="slotProps">
              {{
                (slotProps.data.percentage * 100).toFixed(2) ||
                $t("reports.network.common.noData")
              }}
            </template>
          </Column>
          <Column
            sortable
            :header="
              $t('reports.network.feasibility.requiredConcepts.timeSeries')
            "
            field="time_series"
          >
            <template #body="slotProps">
              {{
                slotProps.data.time_series
                  ? slotProps.data.time_series[0] === false
                    ? $t(
                        "reports.network.feasibility.requiredConcepts.nonStationary",
                      )
                    : $t(
                        "reports.network.feasibility.requiredConcepts.stationary",
                      )
                  : $t("reports.network.common.noData")
              }}
            </template>
          </Column>
          <Column
            sortable
            :header="$t('reports.network.feasibility.requiredConcepts.issues')"
            field="issues"
          >
            <template #body="slotProps">
              {{ slotProps.issues ? slotProps.data.issues[0] : "" }}
            </template>
          </Column>
          <Column
            :hidden="
              ![
                ...getSourcesOverview.map((value) =>
                  value.concepts.filter(
                    (concept) => concept.domain === 'MEASUREMENT',
                  ),
                ),
              ].filter((value) => value.length).length
            "
            sortable
            :header="
              $t(
                'reports.network.feasibility.requiredConcepts.percentWithValues',
              )
            "
            field="measurement"
          >
            <template #body="slotProps">
              {{
                !slotProps.data.measurement
                  ? isNaN(slotProps.data.measurement)
                    ? $t("reports.network.common.noData")
                    : $t("common.notAvailable")
                  : slotProps.data.measurement
              }}
            </template>
          </Column>
        </DataTable>
      </template>
    </DataTable>
    <Divider />
    <Message :closable="false" severity="info">
      {{ $t("reports.network.feasibility.requiredConcepts.info") }}
    </Message>
  </Panel>
</template>

<script setup lang="ts">
import { DOMAIN_SUMMARY } from "@/shared/config/files";
import { useStore } from "vuex";
import { FETCH_MULTIPLE_FILES_BY_SOURCE } from "@/processes/exploreReports/model/store/actions.type";
import { computed, ref, watch, Ref, onBeforeMount } from "vue";
import { ConceptSearchForm } from "@/widgets/conceptSearchForm";
import { webApiActions } from "@/shared/api/webAPI";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Message from "primevue/message";
import Divider from "primevue/divider";
import Panel from "primevue/panel";
import environment from "@/shared/api/environment";
import { CONCEPT_METADATA } from "@/shared/api/duckdb/files";
import { formatComma } from "@/shared/lib/formatters";

const store = useStore();
const dialog: Ref<boolean> = ref(false);
const addedConcepts = ref({});
const conceptsData = ref([]);
const successMessage = ref([]);
const expanded = ref([]);
const sources = ref([]);
const missingConcepts = ref([]);

const addedConceptsCount = computed(function () {
  return Object.keys(addedConcepts.value).filter(
    (key) => addedConcepts.value[key] === "Loaded",
  ).length;
});

const emit = defineEmits(["overlappingDataChanged"]);

const filterSourcesWithData = computed(function () {
  return sources.value.filter((data) => data.concepts.length);
});
watch(filterSourcesWithData, () => {
  emit("overlappingDataChanged", filterSourcesWithData.value);
});

const getSourcesOverview = computed(() => {
  return filterSourcesWithData.value.map((source) => {
    const populations = source.concepts.map((concept) => concept.population);
    const issuesCount = source.concepts.filter(
      (concept) => !concept.issues,
    ).length;
    const timeSeriesIssuesCount = source.concepts.filter(
      (concept) => concept.time_series?.[0] === false,
    ).length;

    return {
      ...source,
      min_population: Math.min(...populations),
      max_population: Math.max(...populations),
      issues: issuesCount,
      time_series_issues: timeSeriesIssuesCount,
    };
  });
});
const getDomainSummary = async () => {
  await store.dispatch(FETCH_MULTIPLE_FILES_BY_SOURCE, {
    files: [
      {
        name: DOMAIN_SUMMARY,
        instanceParams: [{ domain: "measurement", concept: "" }],
      },
    ],
    criticalError: false,
  });

  return store.getters.getData.domainSummary.map(({ data, source }) => ({
    parsedData: data,
    source,
  }));
};

const addConceptToList = function (concepts) {
  concepts.forEach((concept) => {
    const source = sources.value.find(
      (source) => source.cdm_name === concept.cdm_name,
    );
    if (source) {
      source.concepts.push(concept);
    }
  });
};
const getConceptsForRequest = (measurement = []) => {
  return conceptsData.value.map((value) => {
    const sourceAbbreviation = value.source?.cdm_source_abbreviation;
    let conceptId,
      conceptName,
      domain,
      population,
      percentage,
      timeSeries,
      issues;

    if (environment.DUCKDB_ENABLED) {
      const metadata = value?.data[CONCEPT_METADATA][0];
      conceptId = metadata.CONCEPT_ID;
      conceptName = metadata.CONCEPT_NAME;
      domain = metadata.DOMAIN;
      population = metadata.NUM_PERSONS;
      percentage = metadata.PERCENT_PERSONS;
      timeSeries = metadata.IS_STATIONARY;
      issues = metadata.COUNT_FAILED;
    } else {
      conceptId = value?.data.CONCEPT_ID[0];
      conceptName = value?.data.CONCEPT_NAME[0];
      domain = value?.data.CDM_TABLE_NAME[0];
      population = value?.data.NUM_PERSONS[0];
      percentage = value?.data.PERCENT_PERSONS[0];
      timeSeries = value?.data.IS_STATIONARY;
      issues = value?.data.COUNT_FAILED;
    }

    const missingData = measurement.length
      ? measurement
          .find((source) => source.source === sourceAbbreviation)
          ?.parsedData.find(
            (summaryReport) => summaryReport.CONCEPT_ID == conceptId,
          )?.PERCENT_MISSING_VALUES
      : null;

    return {
      concept_id: conceptId,
      concept_name: conceptName,
      domain: domain,
      population: population,
      percentage: percentage,
      cdm_name: sourceAbbreviation,
      time_series: timeSeries,
      issues: issues,
      measurement:
        missingData !== null ? ((1 - missingData) * 100).toFixed(2) : null,
    };
  });
};

const close = function () {
  dialog.value = false;
  store.dispatch(webApiActions.RESET_API_STORAGE);
  successMessage.value = [];
};
const save = function (item) {
  conceptsData.value = store.getters.getData.concept;
  addedConcepts.value = { ...addedConcepts.value, ...item };
  if (!conceptsData.value) {
    return;
  }
  let withMeasurement;
  if (environment.DUCKDB_ENABLED) {
    withMeasurement = conceptsData.value.filter(
      (value) => value.data[CONCEPT_METADATA].CDM_TABLE_NAME === "MEASUREMENT",
    );
  } else {
    withMeasurement = conceptsData.value.filter(
      (value) => value.data.CDM_TABLE_NAME[0] === "MEASUREMENT",
    );
  }
  if (withMeasurement.length) {
    getDomainSummary().then((value) => {
      addConceptToList(getConceptsForRequest(value));
    });
  } else {
    addConceptToList(getConceptsForRequest());
  }
};

onBeforeMount(() => {
  sources.value = store.getters.getSources.map((value) => ({
    cdm_name: value.cdm_source_abbreviation,
    concepts: [],
  }));
});
</script>

<script lang="ts">
export default {
  name: "RequiredConcepts",
};
</script>

<style scoped></style>

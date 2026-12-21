<template>
  <Panel
    toggleable
    :header="$t('reports.network.feasibility.desiredDomains.title')"
    fluid
  >
    <DataTable
      :striped-rows="store.getters.getSettings.strippedRows"
      removable-sort
      size="small"
      :value="getDomainsData"
      :rows="10"
      :rowsPerPageOptions="[5, 10, 20, 50]"
    >
      <template #header>
        <MultiSelect
          style="width: 100%"
          v-model="switchDomains"
          :options="items"
          display="chip"
          option-value="value"
          option-label="text"
          :placeholder="$t('reports.network.feasibility.selectDomains')"
        ></MultiSelect
      ></template>
      <Column :header="$t('common.dataSource')" field="cdm_name"></Column>
      <Column
        :hiden="!getDomainsData[0]?.condition_occurrence.show"
        sortable
        :header="
          $t('reports.network.feasibility.desiredDomains.conditionOccurrence')
        "
        field="condition_occurrence.data"
      >
        <template #body="slotProps">
          {{
            slotProps.data.condition_occurrence.data
              ? $t("common.yes")
              : $t("common.no")
          }}
        </template>
      </Column>
      <Column
        :hidden="!getDomainsData[0]?.drug_exposure.show"
        sortable
        :header="$t('reports.network.feasibility.desiredDomains.drugExposure')"
        field="drug_exposure.data"
      >
        <template #body="slotProps">
          {{
            slotProps.data.drug_exposure.data
              ? $t("common.yes")
              : $t("common.no")
          }}
        </template>
      </Column>
      <Column
        :hidden="!getDomainsData[0]?.device_exposure.show"
        :header="
          $t('reports.network.feasibility.desiredDomains.deviceExposure')
        "
        field="device_exposure.data"
      >
        <template #body="slotProps">
          {{
            slotProps.data.device_exposure.data
              ? $t("common.yes")
              : $t("common.no")
          }}
        </template>
      </Column>
      <Column
        :hidden="!getDomainsData[0]?.measurement.show"
        :header="$t('reports.network.feasibility.domains.measurement')"
        field="measurement.data"
      >
        <template #body="slotProps">
          {{
            slotProps.data.measurement.data ? $t("common.yes") : $t("common.no")
          }}
        </template>
      </Column>
      <Column
        :hidden="!getDomainsData[0]?.death.show"
        :header="$t('reports.network.feasibility.domains.death')"
        field="death.data"
      >
        <template #body="slotProps">
          {{ slotProps.data.death.data ? $t("common.yes") : $t("common.no") }}
        </template>
      </Column>
      <Column
        :hidden="!getDomainsData[0]?.procedure_occurrence.show"
        :header="
          $t('reports.network.feasibility.desiredDomains.procedureOccurrence')
        "
        field="procedure_occurrence.data"
      >
        <template #body="slotProps">
          {{
            slotProps.data.procedure_occurrence.data
              ? $t("common.yes")
              : $t("common.no")
          }}
        </template>
      </Column>
      <Column
        :hidden="!getDomainsData[0]?.observation_period.show"
        :header="$t('reports.network.feasibility.domains.observation')"
        field="observation_period.data"
      >
        <template #body="slotProps">
          {{
            slotProps.data.observation_period.data
              ? $t("common.yes")
              : $t("common.no")
          }}
        </template>
      </Column>
    </DataTable>

    <Divider></Divider>
    <Message :closable="false" severity="info">
      {{ $t("reports.network.feasibility.desiredDomains.info") }}
    </Message>
  </Panel>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { computed, ref, watch } from "vue";
import Message from "primevue/message";
import Panel from "primevue/panel";
import Divider from "primevue/divider";
import MultiSelect from "primevue/multiselect";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useStore } from "vuex";

interface Props {
  data: [];
}

const store = useStore();
const { t } = useI18n();
const props = defineProps<Props>();

const items = ref([
  {
    value: "condition_occurrence",
    text: t("reports.network.feasibility.domains.conditionOccurrence"),
  },
  {
    value: "drug_exposure",
    text: t("reports.network.feasibility.domains.drugExposure"),
  },
  {
    value: "device_exposure",
    text: t("reports.network.feasibility.domains.deviceExposure"),
  },
  {
    value: "measurement",
    text: t("reports.network.feasibility.domains.measurement"),
  },
  { value: "death", text: t("reports.network.feasibility.domains.death") },
  {
    value: "procedure_occurrence",
    text: t("reports.network.feasibility.domains.procedureOccurrence"),
  },
  {
    value: "observation_period",
    text: t("reports.network.feasibility.domains.observation"),
  },
]);

const domainMap = ref({
  condition_occurrence: "1000000",
  drug_exposure: "0100000",
  device_exposure: "0010000",
  measurement: "0001000",
  death: "0000100",
  procedure_occurrence: "0000010",
  observation_period: "0000001",
});

const switchDomains = ref([]);
const getDomainsData = computed(function () {
  if (switchDomains.value.length) {
    return props.data.map((value) => ({
      cdm_name: value.source,
      condition_occurrence: {
        data: value.data.filter(
          (bits) => domainMap.value.condition_occurrence === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("condition_occurrence"),
      },
      drug_exposure: {
        data: value.data.filter(
          (bits) => domainMap.value.drug_exposure === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("drug_exposure"),
      },
      device_exposure: {
        data: value.data.filter(
          (bits) => domainMap.value.device_exposure === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("device_exposure"),
      },
      measurement: {
        data: value.data.filter(
          (bits) => domainMap.value.measurement === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("measurement"),
      },
      death: {
        data: value.data.filter(
          (bits) => domainMap.value.death === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("death"),
      },
      procedure_occurrence: {
        data: value.data.filter(
          (bits) => domainMap.value.procedure_occurrence === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("procedure_occurrence"),
      },
      observation_period: {
        data: value.data.filter(
          (bits) => domainMap.value.observation_period === bits.DOMAIN_BITS,
        )[0]?.COUNT_VALUE,

        show: switchDomains.value.includes("observation_period"),
      },
    }));
  } else {
    return [];
  }
});

const getDesiredDomainsOverview = computed(function () {
  if (switchDomains.value.length && getDomainsData.value.length) {
    return getDomainsData.value.map((value) => ({
      cdm_name: value.cdm_name,
      allDomainsPresent:
        Object.values(value).filter((domain) => domain.data && domain.show)
          .length === switchDomains.value.length,
    }));
  } else {
    return [];
  }
});

const emit = defineEmits(["desiredDomainsDataChanged"]);

watch(getDesiredDomainsOverview, () => {
  emit("desiredDomainsDataChanged", getDesiredDomainsOverview.value);
});
</script>

<script lang="ts">
export default {
  name: "DesiredDomains",
};
</script>

<style scoped></style>

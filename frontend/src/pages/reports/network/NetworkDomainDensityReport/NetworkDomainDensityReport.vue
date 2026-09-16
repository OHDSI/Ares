<template>
  <div class="flex flex-col gap-10" v-if="!store.getters.getErrors">
    <DomainDensityPanel
      v-for="domain in domains"
      :key="domain"
      :domain="domain"
      :rows="rowsByDomain[domain]"
      :source-color-map="sourceColorMap"
      :source-label-by-key="sourceLabelByKey"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useStore } from "vuex";
import DomainDensityPanel from "@/pages/reports/network/NetworkDomainDensityReport/charts/domainDensityPanel";
import {
  buildOrderedDomains,
  buildSourceColorMap,
} from "@/pages/reports/network/NetworkDomainDensityReport/lib/domainDensity";

const store = useStore();

const data = computed(() => store.getters.getData.networkDomainDensity || []);

const domains = computed(() => buildOrderedDomains(data.value));

const sourceColorMap = computed(() => buildSourceColorMap(data.value));

const sourceLabelByKey = computed(() =>
  data.value.reduce((acc, row) => {
    acc[row.cdm_source_key] = row.cdm_source_abbreviation;
    return acc;
  }, {}),
);

const rowsByDomain = computed(() =>
  domains.value.reduce((acc, domain) => {
    acc[domain] = data.value.filter((row) => row.domain === domain);
    return acc;
  }, {}),
);
</script>

<style scoped></style>

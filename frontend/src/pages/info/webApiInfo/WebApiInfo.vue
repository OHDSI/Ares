<template>
  <div>
    <Panel
      :header="$t('info.webApi.details')"
      v-if="store.getters.getApiData.serviceDetails"
    >
      <div
        class="flex flex-col gap-10"
        v-if="store.getters.getApiData.serviceDetails"
      >
        <div
          v-for="(value, propertyName) in getApiMetadata()"
          :key="propertyName"
          class="pl-8"
        >
          {{ propertyName }}: {{ value }}
        </div>
      </div>
      <div v-else>
        <h3 class="text-xl">{{ $t("info.webApi.unavailable") }}</h3>
      </div>
    </Panel>

    <Panel
      :header="$t('info.webApi.sources')"
      v-if="store.getters.getApiData.apiSources"
    >
      <DataTable
        :striped-rows="store.getters.getSettings.strippedRows"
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
        :value="store.getters.getApiData.apiSources"
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
      >
        <Column :header="$t('common.source')" field="sourceKey"> </Column>
        <Column
          :header="$t('info.webApi.sourceDialect')"
          field="sourceDialect"
        ></Column>
        <Column
          :header="$t('info.webApi.sourceName')"
          field="sourceName"
        ></Column>
        <Column field="sourceId" :header="$t('info.webApi.sourceId')"> </Column>
      </DataTable>
    </Panel>
    <h1 v-else class="text-center text-black dark:text-white">
      {{ $t("info.webApi.noData") }}
    </h1>
  </div>
</template>

<script setup lang="ts">
import { useStore } from "vuex";
import { useI18n } from "vue-i18n";
import Panel from "primevue/panel";

import DataTable from "primevue/datatable";
import Column from "primevue/column";

const store = useStore();
const { t } = useI18n();

const getApiMetadata = function () {
  const data = store.getters.getApiData.serviceDetails;
  return {
    [t("info.webApi.version")]: data.version,
    [t("info.webApi.timestamp")]: data.buildInfo.timestamp,
    [t("info.webApi.branch")]: data.buildInfo.branch,
    [t("info.webApi.commitId")]: data.buildInfo.commitId,
  };
};
</script>

<script lang="ts">
export default {
  name: "WebApiInfo",
};
</script>

<style scoped></style>

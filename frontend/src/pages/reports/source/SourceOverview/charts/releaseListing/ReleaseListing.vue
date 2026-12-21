<template>
  <Panel :header="$t('reports.source.releaseListing.title')">
    <DataTable
      :striped-rows="store.getters.getSettings.strippedRows"
      size="small"
      :value="getTable"
      paginator
      :currentPageReportTemplate="
        $t('common.pageReport', {
          first: '{first}',
          last: '{last}',
          totalRecords: '{totalRecords}',
        })
      "
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
      :rows="5"
      :rowsPerPageOptions="[5, 10, 20, 50]"
      tableStyle="min-width: 50rem"
      removable-sort
    >
      <Column sortable field="release_name" :header="$t('common.releaseDate')">
      </Column>
      <Column
        :pt="{ headerContent: 'justify-end' }"
        sortable
        field="count_person"
        :header="$t('reports.source.releaseListing.countPerson')"
      >
        <template #body="slotProps">
          <div class="flex flex-row justify-end">
            <router-link
              class="text-blue-400 hover:underline"
              :to="getPersonLink(slotProps.data)"
              :title="slotProps.data.count_person"
              >{{ formatComma(slotProps.data.count_person) }}</router-link
            >
          </div>
        </template>
      </Column>
      <Column
        :pt="{ headerContent: 'justify-end' }"
        sortable
        field="count_data_quality_issues"
        :header="$t('reports.source.releaseListing.dataQualityIssues')"
      >
        <template #body="slotProps">
          <div class="flex flex-row justify-end">
            <router-link
              class="text-blue-400 hover:underline"
              :to="getQualityLink(slotProps.data)"
              >{{
                formatComma(slotProps.data.count_data_quality_issues)
              }}</router-link
            >
          </div>
        </template>
      </Column>
    </DataTable>
    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiClockOutline"
          :tooltip="
            $t('reports.source.releaseListing.averageDaysBetweenReleases')
          "
          :count="getDaysBetweenReleases"
        />
      </div>
    </template>
  </Panel>
</template>

<script setup lang="ts">
import Panel from "primevue/panel";
import { computed } from "vue";
import { useStore } from "vuex";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { mdiClockOutline } from "@mdi/js";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import { formatComma } from "@/shared/lib/formatters";

const store = useStore();

const getTable = computed(function () {
  if (store.getters.explorerLoaded) {
    return store.getters.getSelectedSource.releases;
  } else {
    return [];
  }
});

const getQualityLink = function (item) {
  return {
    name: "dataQuality",
    params: {
      cdm: store.getters.getSelectedSource.cdm_source_key,
      release: item.release_id,
    },
    query: { tab: "overview" },
  };
};
const getPersonLink = function (item) {
  return {
    name: "person",
    params: {
      cdm: store.getters.getSelectedSource.cdm_source_key,
      release: item.release_id,
    },
  };
};

const getDaysBetweenReleases = computed(function () {
  if (store.getters.explorerLoaded) {
    const dates = store.getters.getSelectedSource.releases.map(
      (value) => new Date(value.release_name),
    );
    const numbers = [];

    for (let i = 0; i < dates.length - 1; i++) {
      numbers.push((dates[i] - dates[i + 1]) / (1000 * 60 * 60 * 24));
    }

    return numbers.length
      ? (
          numbers.reduce((prevValue, current) => prevValue + current, 0) /
          numbers.length
        ).toFixed(0)
      : 0;
  } else {
    return [];
  }
});
</script>

<style scoped></style>

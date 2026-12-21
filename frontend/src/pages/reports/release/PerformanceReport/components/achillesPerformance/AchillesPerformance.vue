<template>
  <Panel :header="$t('reports.release.performance.achillesTitle')">
    <DataTable
      :striped-rows="store.getters.getSettings.strippedRows"
      size="small"
      :globalFilterFields="['analysis_id', 'analysis_name']"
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
      :value="filteredRecords"
      :rows="10"
      :rowsPerPageOptions="[5, 10, 20, 50]"
    >
      <template #header>
        <div>
          <InputGroup unstyled>
            <InputGroupAddon>
              <i class="pi pi-search"></i>
            </InputGroupAddon>
            <InputText
              class="rounded-r-lg"
              style="width: 45rem"
              unstyled
              v-model="newFilters['global'].value"
              :placeholder="$t('common.searchInTable')"
            />
          </InputGroup>
        </div>
      </template>
      <Column
        sortable
        :header="$t('reports.release.performance.analysisId')"
        field="analysis_id"
      >
        <template #body="slotProps">
          <div>
            <a
              target="_new"
              :href="
                links.getSqlQueryLink(
                  `analyses/${slotProps.data.analysis_id}.sql`,
                )
              "
              >{{ slotProps.data.analysis_id }}</a
            >
          </div>
        </template>
      </Column>
      <Column
        sortable
        :header="$t('reports.release.performance.analysisName')"
        field="analysis_name"
      ></Column>
      <Column
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        sortable
        :header="$t('reports.release.performance.durationSeconds')"
        field="elapsed_seconds"
      ></Column>
    </DataTable>
    <template #footer>
      <div class="flex flex-row gap-2">
        <ChartActionIcon
          :icon="mdiHelpCircle"
          :tooltip="$t('reports.release.performance.achillesHelp')"
        />
        <ChartActionIcon
          :icon="mdiOpenInNew"
          :tooltip="$t('reports.release.performance.achillesDescription')"
          @iconClicked="openNewTab(links.getAchillesLink())"
        />
        <ChartActionIcon
          v-if="store.getters.getQueryIndex"
          :icon="mdiCodeBraces"
          :tooltip="$t('common.viewExportQuery')"
          @iconClicked="
            openNewTab(
              links.getSqlQueryLink(
                store.getters.getQueryIndex.ACHILLES_PERFORMANCE[0],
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
import { ref, computed } from "vue";
import { useStore } from "vuex";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Panel from "primevue/panel";
import InputText from "primevue/inputtext";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import InputGroup from "primevue/inputgroup";
import InputGroupAddon from "primevue/inputgroupaddon";
import { FilterMatchMode } from "primevue/api";
import { mdiCodeBraces, mdiHelpCircle, mdiOpenInNew } from "@mdi/js";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();

const filters = ref({});
const newFilters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const filteredRecords = computed(function () {
  return store.getters.getData.achilles_performance.filter((d) => {
    return Object.keys(filters.value).every((f) => {
      return (
        filters.value[f as keyof typeof filters].length < 1 ||
        filters.value[f as keyof typeof filters].includes(d[f])
      );
    });
  });
});
</script>

<style scoped></style>

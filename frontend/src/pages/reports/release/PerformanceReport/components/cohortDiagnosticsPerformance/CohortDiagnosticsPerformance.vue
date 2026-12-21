<template>
  <Panel :header="$t('reports.release.performance.cohortDiagnosticsTitle')">
    <DataTable
      :striped-rows="store.getters.getSettings.strippedRows"
      size="small"
      :globalFilterFields="['task', 'cohortIds', 'parent']"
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
      :value="data"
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
        :header="$t('reports.release.performance.taskName')"
        field="task"
      >
      </Column>
      <Column
        sortable
        :header="$t('reports.release.performance.id')"
        field="cohortIds"
      ></Column>
      <Column
        sortable
        :header="$t('reports.release.performance.parent')"
        field="parent"
      ></Column>
      <Column
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        sortable
        :header="$t('reports.release.performance.durationSeconds')"
        field="executionTime"
      >
        <template v-slot:body="slotProps">
          <span>{{ parseFloat(slotProps.data.executionTime).toFixed(2) }}</span>
        </template>
      </Column>
    </DataTable>
  </Panel>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useStore } from "vuex";
import Panel from "primevue/panel";
import InputText from "primevue/inputtext";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import InputGroup from "primevue/inputgroup";
import InputGroupAddon from "primevue/inputgroupaddon";
import { FilterMatchMode } from "primevue/api";
import { COHORT_DIAGNOSTICS_PERFORMANCE } from "@/shared/config/files";

const store = useStore();

const newFilters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const data = computed(() => {
  return store.getters.getData[COHORT_DIAGNOSTICS_PERFORMANCE];
});
</script>

<style scoped></style>

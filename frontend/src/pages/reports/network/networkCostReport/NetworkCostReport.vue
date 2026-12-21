<template>
  <Panel :header="$t('reports.network.cost.title')">
    <DataTable
      v-if="data"
      :striped-rows="store.getters.getSettings.strippedRows"
      removable-sort
      size="small"
      :value="data"
    >
      <Column :header="$t('common.source')" field="SOURCE">
        <template #body="slotProps">
          <router-link
            class="text-blue-400 hover:underline"
            :to="redirectToPage(slotProps.data)"
            :title="slotProps.data.SOURCE"
          >
            {{ slotProps.data.SOURCE }}
          </router-link>
        </template>
      </Column>
      <Column
        :header="$t('reports.network.common.latestRelease')"
        field="LATEST_RELEASE"
      >
        <template #body="slotProps">
          <router-link
            class="text-blue-400 hover:underline"
            :to="redirectToPage(slotProps.data)"
            :title="slotProps.data.LATEST_RELEASE"
          >
            {{ slotProps.data.LATEST_RELEASE }}
          </router-link>
        </template>
      </Column>
      <Column
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        :header="$t('reports.network.cost.totalCost')"
        field="TOTAL_COST"
      >
        <template #body="slotProps">
          {{
            parseFloat(slotProps.data.TOTAL_COST) &&
            !isNaN(parseFloat(slotProps.data.TOTAL_COST))
              ? `${isoToSymbol(slotProps.data.CURRENCY_CODE)} ${formatComma(
                  slotProps.data.TOTAL_COST,
                )}`
              : $t("reports.network.common.noData")
          }}
        </template>
      </Column>
      <Column
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        :header="$t('reports.network.cost.totalPaid')"
        field="TOTAL_CHARGE"
      >
        <template #body="slotProps">
          {{
            parseFloat(slotProps.data.TOTAL_COST) &&
            !isNaN(parseFloat(slotProps.data.TOTAL_COST))
              ? `${isoToSymbol(slotProps.data.CURRENCY_CODE)} ${formatComma(
                  slotProps.data.TOTAL_COST,
                )}`
              : $t("reports.network.common.noData")
          }}
        </template>
      </Column>
      <Column
        style="text-align: end"
        :pt="{ headerContent: 'justify-end' }"
        :header="$t('reports.network.cost.totalCharge')"
        field="TOTAL_PAID"
      >
        <template #body="slotProps">
          {{
            parseFloat(slotProps.data.TOTAL_COST) &&
            !isNaN(parseFloat(slotProps.data.TOTAL_COST))
              ? `${isoToSymbol(slotProps.data.CURRENCY_CODE)} ${formatComma(
                  slotProps.data.TOTAL_COST,
                )}`
              : $t("reports.network.common.noData")
          }}
        </template>
      </Column>
    </DataTable>
  </Panel>
</template>

<script setup lang="ts">
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Panel from "primevue/panel";
import { useStore } from "vuex";
import { computed } from "vue";
import { formatComma, isoToSymbol } from "@/shared/lib/formatters";

const store = useStore();

const data = computed(() => store.getters.getData.networkCostIndex);

function redirectToPage(data) {
  return {
    name: "costTable",
    params: {
      cdm: data.SOURCE,
      release: data.LATEST_RELEASE,
    },
  };
}
</script>

<style scoped></style>

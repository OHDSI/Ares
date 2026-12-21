<template>
  <DataTable
    :striped-rows="store.getters.getSettings.strippedRows"
    unstyled
    removableSort
    v-model:expandedRows="expanded"
    size="small"
    v-model:filters="filters"
    :value="checks"
    paginator
    :currentPageReportTemplate="
      $t('common.pageReport', {
        first: '{first}',
        last: '{last}',
        totalRecords: '{totalRecords}',
      })
    "
    paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
    :rows="10"
    filterDisplay="row"
    :globalFilterFields="[
      'cdmTableName',
      'cdmFieldName',
      'failed',
      'category',
      'checkDescription',
    ]"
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
            :value="route.query.search"
            @update:modelValue="debouncedSearch"
            :placeholder="$t('common.searchInTable')"
          />
        </InputGroup>
        <ColumnSelector
          compact
          :model-value="columnsToDisplay"
          :options="availableHeaders"
          @update:modelValue="updateSelectedHeaders"
        />
      </div>
    </template>
    <template #empty>
      {{ $t("reports.release.dataQuality.results.noMatchingRows") }}
    </template>
    <Column
      unstyled
      :hidden="!columnsToDisplay.includes('failed')"
      sortable
      filter-field="failed"
      :show-filter-menu="false"
      :show-clear-button="false"
      field="failed"
      :header="$t('reports.release.dataQuality.results.status')"
    >
      <template #body="{ data }">
        {{ data.failed }}
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          show-clear
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="statusOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        ></MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      :hidden="!columnsToDisplay.includes('cdmTableName')"
      sortable
      :header="$t('common.table')"
      filterField="cdmTableName"
    >
      <template #body="{ data }">
        <div class="flex align-items-center gap-2">
          {{ data.cdmTableName }}
        </div>
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          show-clear
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="cdmTableNamesOptions"
          :maxSelectedLabels="2"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :maxSelectedLabels="2"
      :show-filter-menu="false"
      :show-clear-button="false"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('cdmFieldName')"
      sortable
      field="cdmFieldName"
      filter-field="cdmFieldName"
      :header="$t('reports.release.dataQuality.results.field')"
      style="min-width: 12rem; text-align: end"
    >
      <template #body="{ data }">
        {{ data.cdmFieldName }}
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="cdmFieldNameOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      :hidden="!columnsToDisplay.includes('checkName')"
      sortable
      filter-field="checkName"
      field="checkName"
      :header="$t('reports.release.dataQuality.results.check')"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
    >
      <template #body="{ data }">
        {{ data.checkName }}
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="checkNameOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('category')"
      sortable
      filter-field="category"
      field="category"
      :header="$t('common.category')"
    >
      <template #body="{ data }">
        {{ data.category }}
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="categoryOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('subcategory')"
      sortable
      filter-field="subcategory"
      field="subcategory"
      :header="$t('reports.release.dataQuality.results.subcategory')"
    >
      <template #body="slotProps">
        {{
          slotProps.data.subcategory
            ? slotProps.data.subcategory
            : $t("reports.release.dataQuality.results.none")
        }}
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="subcategoryOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('context')"
      sortable
      filter-field="context"
      field="context"
      :header="$t('reports.release.dataQuality.results.context')"
    >
      <template #body="{ data }">
        {{ data.context }}
      </template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="contextsOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('checkLevel')"
      sortable
      filter-field="checkLevel"
      field="checkLevel"
      :header="$t('reports.release.dataQuality.results.checkLevel')"
    >
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="checkLevelOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('notesValue')"
      sortable
      filter-field="notesValue"
      field="notesValue"
      :header="$t('common.notes')"
    >
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="notesValueOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('isError')"
      sortable
      filter-field="isError"
      field="isError"
      :header="$t('reports.release.dataQuality.results.error')"
    >
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="isErrorOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>
    <Column
      :show-filter-menu="false"
      :show-clear-button="false"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('notApplicable')"
      sortable
      filter-field="notApplicable"
      field="notApplicable"
      :header="$t('reports.release.dataQuality.results.notApplicable')"
    >
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="notApplicableOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
    </Column>

    <Column
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('checkDescription')"
      sortable
      field="checkDescription"
      :header="$t('common.description')"
    >
      <template #body="slotProps">
        {{ renderDescription(slotProps.data) }}
      </template>
    </Column>
    <Column
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('pctViolatedRows')"
      sortable
      field="pctViolatedRows"
      :header="$t('reports.release.dataQuality.results.percentRecordsFailed')"
    >
      <template #body="slotProps">
        <div class="text-right">
          {{ renderPercentPassed(slotProps.data) }} %
        </div>
      </template>
    </Column>
    <Column
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('numViolatedRows')"
      sortable
      field="numViolatedRows"
      :header="$t('reports.release.dataQuality.results.recordsFailed')"
    >
      <template #body="slotProps">
        {{ formatComma(slotProps.data.numViolatedRows) }}
      </template>
    </Column>
    <Column
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('numDenominatorRows')"
      sortable
      field="numDenominatorRows"
      :header="$t('reports.release.dataQuality.results.totalRecords')"
    >
      <template #body="slotProps">
        <div class="text-right">
          {{ formatComma(slotProps.data.numDenominatorRows) }}
        </div>
      </template>
    </Column>
    <Column
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      :hidden="!columnsToDisplay.includes('executionTime')"
      sortable
      field="executionTime"
      :header="$t('reports.release.dataQuality.results.executionDuration')"
    >
    </Column>
    <Column
      v-if="checks[0].delta"
      style="text-align: end; min-width: 12rem"
      :pt="{ headerContent: 'justify-end' }"
      sortable
      filter-field="delta"
      field="delta"
      :show-clear-button="false"
      :show-filter-menu="false"
    >
      <template #header>
        <svg-icon type="mdi" :path="mdiDelta"></svg-icon
      ></template>
      <template #filter="{ filterModel, filterCallback }">
        <MultiSelect
          :maxSelectedLabels="2"
          filter
          v-model="filterModel.value"
          @change="filterCallback()"
          :options="deltaOptions"
          :placeholder="$t('common.selectOne')"
          class="p-column-filter w-full"
          style="min-width: 12rem"
        >
          <template #option="slotProps">
            {{ slotProps.option }}
          </template>
        </MultiSelect>
      </template>
      <template #body="slotProps">
        <div v-if="slotProps.data.delta === 'NEW'" class="text-red-600">
          {{ slotProps.data.delta }}
        </div>
        <div v-if="slotProps.data.delta === 'EXISTING'" class="text-yellow-600">
          {{ slotProps.data.delta }}
        </div>
        <div v-if="slotProps.data.delta === 'RESOLVED'" class="text-green-600">
          {{ slotProps.data.delta }}
        </div>
        <div v-if="slotProps.data.delta === 'STABLE'" class="text-blue-600">
          {{ slotProps.data.delta }}
        </div>
      </template>
    </Column>

    <Column expander style="width: 5rem" />

    <template #expansion="slotProps">
      <div class="p-3 flex flex-col gap-2">
        <table>
          <tbody>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.checkName") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.checkName }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold">{{ $t("common.description") }}</h3>
              </td>
              <td>
                <div>
                  {{
                    $t(
                      "reports.release.dataQuality.results.descriptionWithThreshold",
                      {
                        description: slotProps.data.checkDescription,
                        value: slotProps.data.thresholdValue,
                      },
                    )
                  }}
                </div>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.threshold") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.thresholdValue }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">{{ $t("common.notes") }}</h3>
              </td>
              <td>
                <p>{{ slotProps.data.notesValue }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.checkLevel") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.checkLevel }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">{{ $t("common.table") }}</h3>
              </td>
              <td>
                <p>
                  <a
                    :href="links.getDocsLink(slotProps.data.cdmTableName)"
                    target="_blank"
                  >
                    {{ slotProps.data.cdmTableName }}
                    <!--                <v-icon small>mdi-open-in-new</v-icon>-->
                  </a>
                </p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.field") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.cdmFieldName }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.conceptId") }}
                </h3>
              </td>
              <td>
                <p>
                  <router-link
                    v-if="slotProps.data.conceptId != undefined"
                    :to="getConceptDrilldown(slotProps.data)"
                    color="primary"
                  >
                    {{ slotProps.data.conceptId }}
                    <!--                <v-icon small>mdi-open-in-new</v-icon>-->
                  </router-link>
                </p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.unitConceptId") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.UNIT_conceptId }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.rowsViolated") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.numViolatedRows }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.rowsTotal") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.numDenominatorRows }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{
                    $t(
                      "reports.release.dataQuality.results.percentRowsViolated",
                    )
                  }}
                </h3>
              </td>
              <td>
                <p>{{ (slotProps.data.pctViolatedRows * 100).toFixed(2) }} %</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.executionTime") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.executionTime }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.errors") }}
                </h3>
              </td>
              <td>
                <p>{{ slotProps.data.ERROR }}</p>
              </td>
            </tr>
            <tr>
              <td>
                <h3 class="font-bold" cols="2">
                  {{ $t("reports.release.dataQuality.results.sqlQuery") }}
                </h3>
              </td>
              <td>
                <Codemirror
                  :model-value="slotProps.data.queryText"
                  :extensions="extensions"
                  disabled
                ></Codemirror>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </DataTable>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { links } from "@/shared/config/links";
import { useStore } from "vuex";
import { computed, onBeforeMount, Ref, ref, watch } from "vue";
import SvgIcon from "@/shared/ui/svgIcon";
import { DataTableHeader } from "@/shared/interfaces/DataTableHeader";
import { debounce } from "lodash";
import { useRoute, useRouter } from "vue-router";
import { Codemirror } from "vue-codemirror";
import { sql } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";
import { FilterMatchMode } from "primevue/api";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import InputText from "primevue/inputtext";
import Dropdown from "primevue/dropdown";
import InputGroup from "primevue/inputgroup";
import InputGroupAddon from "primevue/inputgroupaddon";
import MultiSelect from "primevue/multiselect";
import { mdiDelta } from "@mdi/js";
import ColumnSelector from "@/shared/ui/columnSelector";
import { UPDATE_COLUMN_SELECTION } from "@/widgets/settings/model/store/actions.type";
import { formatComma } from "@/shared/lib/formatters";
import { getValuesArray } from "@/shared/lib/utils";

const { t } = useI18n();
const store = useStore();
const route = useRoute();
const router = useRouter();

const checks = ref(store.getters.getData.checkResults);

const extensions = computed(() =>
  store.getters.getSettings?.darkMode ? [sql(), oneDark] : [sql()],
);

//filter field options
const statusOptions = computed(() => {
  return getValuesArray(checks.value, "failed", true);
});

const cdmTableNamesOptions = computed(() => {
  return getValuesArray(checks.value, "cdmTableName", true);
});

const cdmFieldNameOptions = computed(() => {
  return getValuesArray(checks.value, "cdmFieldName", true);
});
const checkNameOptions = computed(() => {
  return getValuesArray(checks.value, "checkName", true);
});
const categoryOptions = computed(() => {
  return getValuesArray(checks.value, "category", true);
});
const subcategoryOptions = computed(() => {
  return getValuesArray(checks.value, "subcategory", true);
});
const contextsOptions = computed(() => {
  return getValuesArray(checks.value, "context", true);
});
const checkLevelOptions = computed(() => {
  return getValuesArray(checks.value, "checkLevel", true);
});
const notesValueOptions = computed(() => {
  return getValuesArray(checks.value, "notesValue", true);
});
const isErrorOptions = computed(() => {
  return getValuesArray(checks.value, "isError", true);
});

const notApplicableOptions = computed(() => {
  return getValuesArray(checks.value, "notApplicable", true);
});

const deltaOptions = computed(() => {
  return getValuesArray(checks.value, "delta", true);
});

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  failed: { value: null, matchMode: FilterMatchMode.IN },
  cdmTableName: { value: null, matchMode: FilterMatchMode.IN },
  cdmFieldName: { value: null, matchMode: FilterMatchMode.IN },
  notApplicable: { value: null, matchMode: FilterMatchMode.IN },
  isError: { value: null, matchMode: FilterMatchMode.IN },
  checkName: { value: null, matchMode: FilterMatchMode.IN },
  category: { value: null, matchMode: FilterMatchMode.IN },
  subcategory: { value: null, matchMode: FilterMatchMode.IN },
  context: { value: null, matchMode: FilterMatchMode.IN },
  checkLevel: { value: null, matchMode: FilterMatchMode.IN },
  notesValue: { value: null, matchMode: FilterMatchMode.IN },
  delta: { value: null, matchMode: FilterMatchMode.IN },
});

const expanded = ref([]);

const headers = ref({
  failed: {
    label: t("reports.release.dataQuality.results.status"),
    sortable: true,
    key: "failed",
    show: true,
    default: true,
  },
  delta: {
    label: t("reports.release.dataQuality.results.delta"),
    sortable: true,
    key: "delta",
    show: true,
    default: true,
  },
  cdmTableName: {
    label: t("common.table"),
    sortable: true,
    key: "cdmTableName",
    show: true,
    default: true,
  },
  isError: {
    label: t("reports.release.dataQuality.results.error"),
    sortable: true,
    key: "isError",
    show: false,
    default: false,
  },
  notApplicable: {
    label: t("reports.release.dataQuality.results.notApplicable"),
    sortable: true,
    key: "notApplicable",
    show: false,
    default: false,
  },
  cdmFieldName: {
    label: t("reports.release.dataQuality.results.field"),
    sortable: true,
    key: "cdmFieldName",
    show: false,
    default: false,
  },
  checkName: {
    label: t("reports.release.dataQuality.results.check"),
    sortable: true,
    key: "checkName",
    show: false,
    default: false,
  },
  category: {
    label: t("common.category"),
    sortable: true,
    key: "category",
    show: false,
    default: false,
  },
  subcategory: {
    label: t("reports.release.dataQuality.results.subcategory"),
    sortable: true,
    key: "subcategory",
    show: false,
    default: false,
  },
  context: {
    label: t("reports.release.dataQuality.results.context"),
    sortable: true,
    key: "context",
    show: false,
    default: false,
  },
  checkLevel: {
    label: t("reports.release.dataQuality.results.level"),
    sortable: true,
    key: "checkLevel",
    show: false,
    default: false,
  },
  notesValue: {
    label: t("common.notes"),
    sortable: true,
    key: "notesValue",
    show: false,
    default: false,
  },
  checkDescription: {
    label: t("common.description"),
    sortable: true,
    key: "checkDescription",
    show: true,
    default: true,
  },
  pctViolatedRows: {
    label: t("reports.release.dataQuality.results.percentRecordsFailed"),
    sortable: true,
    key: "pctViolatedRows",
    show: true,
    default: true,
  },
  numViolatedRows: {
    label: t("reports.release.dataQuality.results.recordsFailed"),
    sortable: true,
    key: "numViolatedRows",
    show: true,
    default: true,
  },
  numDenominatorRows: {
    label: t("reports.release.dataQuality.results.totalRecords"),
    sortable: true,
    key: "numDenominatorRows",
    show: false,
    default: false,
  },
  executionTime: {
    label: t("reports.release.dataQuality.results.executionDuration"),
    sortable: true,
    key: "executionTime",
    show: false,
    default: false,
  },
});
const availableHeaders = computed(() => {
  return Object.values(headers.value);
});

const selectedHeaders = ref([]);
const columnsToDisplay = computed(() => {
  const parsedParams = Object.keys(JSON.parse(filterParams.value));
  return [...selectedHeaders.value, ...parsedParams];
});

const setDefaultSelectedHeaders = function () {
  const settings =
    store.getters.getSettings.columnSelection?.[route.name] || [];

  const defaultHeaders = settings.length
    ? settings.map((val) => ({ ...headers.value[val], show: true }))
    : Object.values(headers.value);
  selectedHeaders.value = defaultHeaders
    .filter((value) => value.show)
    .reduce((acc, val) => [...acc, val.key], []);
};
const getConceptDrilldown = function (item) {
  return {
    name: "networkConcept",
    params: {
      domain: item.cdmTableName.toLowerCase(),
      concept: item.conceptId.toString().trim(),
    },
  };
};
const renderDescription = function (d) {
  if (d.thresholdValue != undefined) {
    return t(
      "reports.release.dataQuality.results.descriptionThresholdSentence",
      {
        description: d.checkDescription,
        value: d.thresholdValue,
      },
    );
  }
  return d.checkDescription;
};
const renderPercentPassed = function (d): string | number {
  return d.pctViolatedRows ? (d.pctViolatedRows * 100).toFixed(2) : 0;
};

const debouncedSearch = debounce(function (data: string): void {
  router
    .push({
      query: {
        search: data,
        tab: 2,
      },
    })
    .then(() => {
      filters.value.global.value = route.query.search;
    });
}, 300);

const filterParams = computed(function () {
  return JSON.stringify(
    Object.keys(route.query)
      .filter((param) => param !== "tab")
      .reduce(
        (acc, key) => ({
          ...acc,
          [key]: route.query[key],
        }),
        {},
      ),
  );
});

const updateFiltersFromUrl = function (): void {
  const parsedParams = JSON.parse(filterParams.value);

  for (const key in filters.value) {
    if (parsedParams[key]) {
      filters.value[key].value = [parsedParams[key]];
    } else {
      filters.value[key].value = null;
    }
  }
};

const updateSelectedHeaders = function (data) {
  selectedHeaders.value = data;
  updateSettings();
};
const updateSettings = () => {
  store.dispatch(UPDATE_COLUMN_SELECTION, {
    [route.name]: selectedHeaders.value,
  });
};

watch(filterParams, (): void => {
  updateFiltersFromUrl();
});

onBeforeMount((): void => {
  setDefaultSelectedHeaders();
  updateFiltersFromUrl();
});

watch(route, () => {
  setDefaultSelectedHeaders();
});
</script>

<style>
td {
  max-width: 300px;
  overflow: auto;
  text-overflow: ellipsis;
  word-break: break-word;
}
</style>

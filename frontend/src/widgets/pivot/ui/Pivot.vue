<template>
  <div class="pivot-wrapper" v-if="data">
    <div class="pivot-controls section">
      <div class="panel-toggle">
        <button
          :class="['panel-btn', { active: activePanel === 0 }]"
          @click="activePanel = 0"
        >
          {{ $t("common.table") }}
        </button>
        <button
          :class="['panel-btn', { active: activePanel === 1 }]"
          @click="activePanel = 1"
        >
          {{ $t("settings.title") }}
        </button>
      </div>

      <div v-if="activePanel === 0" class="attr-panels">
        <div class="attr-panel">
          <label class="field-label">{{
            $t("widgets.pivot.rowAttributes")
          }}</label>
          <MultiSelect
            v-model="selectedRows"
            :options="getDisplayedAttributes"
            class="w-full"
          >
            <template #value>{{ $t("widgets.pivot.addRows") }}</template>
          </MultiSelect>
          <draggable
            v-if="selectedRows.length"
            class="attr-list"
            item-key="id"
            v-model="selectedRows"
          >
            <template #item="{ element }">
              <div class="attr-item">
                <i class="pi pi-bars drag-handle" />
                <span class="attr-name">{{ element }}</span>
                <button class="remove-btn" @click="removeRows(element)">
                  <i class="pi pi-times" />
                </button>
              </div>
            </template>
          </draggable>
          <p class="empty-state attr-empty" v-else>
            {{ $t("widgets.pivot.noRowsSelected") }}
          </p>
        </div>

        <div class="divider" />

        <div class="attr-panel">
          <label class="field-label">{{
            $t("widgets.pivot.columnAttributes")
          }}</label>
          <MultiSelect
            v-model="selectedCols"
            :options="getDisplayedAttributes"
            class="w-full"
          >
            <template #value>{{ $t("widgets.pivot.addColumns") }}</template>
          </MultiSelect>
          <draggable
            v-if="selectedCols.length"
            class="attr-list"
            item-key="id"
            v-model="selectedCols"
          >
            <template #item="{ element }">
              <div class="attr-item">
                <i class="pi pi-bars drag-handle" />
                <span class="attr-name">{{ element }}</span>
                <button class="remove-btn" @click="removeCols(element)">
                  <i class="pi pi-times" />
                </button>
              </div>
            </template>
          </draggable>
          <p class="empty-state attr-empty" v-else>
            {{ $t("widgets.pivot.noColumnsSelected") }}
          </p>
        </div>
      </div>

      <div v-if="activePanel === 1" class="settings-panel">
        <div class="filter-list">
          <div
            v-for="attr in getDisplayedAttributes"
            :key="attr"
            class="filter-item"
          >
            <label class="field-label">{{ attr }}</label>
            <MultiSelect
              v-model="selectedFilters[attr]"
              :options="getUniqueAttributeValues[attr]"
              :placeholder="$t('widgets.pivot.filter')"
              :virtualScrollerOptions="{ itemSize: 20 }"
              class="w-full"
            />
          </div>
        </div>

        <div class="divider" />

        <div>
          <label class="field-label">{{
            $t("widgets.pivot.aggregateFunction")
          }}</label>
          <Dropdown
            v-model="aggregateFunction"
            :options="aggregatorNamesList"
            :placeholder="$t('widgets.pivot.selectFunction')"
            class="w-full"
          />
        </div>

        <div v-if="aggregateFunction === 'Sum'" style="margin-top: 0.75rem">
          <label class="field-label">{{
            $t("widgets.pivot.aggregateValue")
          }}</label>
          <Dropdown
            v-model="aggregateValue[0]"
            :options="getAggregateValues"
            class="w-full"
          />
        </div>
      </div>
    </div>

    <div class="pivot-output">
      <div
        v-if="selectedCols.length || selectedRows.length"
        class="table-container"
      >
        <VuePivottable
          :data="data"
          :rows="selectedRows"
          :cols="selectedCols"
          :aggregators="aggregators"
          :attributes="getDisplayedAttributes"
          :value-filter="getParsedFiltersForPivotTable"
          :aggregator-name="aggregateFunction"
          :vals="aggregateValue"
          :locales="pivotLocales"
          :table-options="
            eventListener
              ? eventListener(router, route, getUniqueAttributeValues)
              : {}
          "
        />
      </div>
      <div class="empty-state pivot-empty" v-else>
        {{ $t("widgets.pivot.empty") }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VuePivottable } from "vue-pivottable";
import "./vue-pivottable.scss";
import { t } from "@/shared/i18n";

// The pivot library's own texts (totals, filter menu). Aggregator names are
// passed separately (aggregators) and stay as they are.
const PIVOT_TEXTS = [
  "renderError",
  "computeError",
  "uiRenderError",
  "selectAll",
  "selectNone",
  "tooMany",
  "filterResults",
  "totals",
  "vs",
  "by",
  "apply",
  "cancel",
  "only",
];
const pivotLocales = {
  en: {
    localeStrings: Object.fromEntries(
      PIVOT_TEXTS.map((k) => [k, t(`widgets.pivot.library.${k}`)]),
    ),
  },
};
import { Ref, ref, computed, onBeforeMount } from "vue";
import draggable from "vuedraggable";

import Dropdown from "primevue/dropdown";
import MultiSelect from "primevue/multiselect";

import {
  useRouter,
  useRoute,
  Router,
  RouteLocationNormalizedLoaded,
} from "vue-router";

const router = useRouter();
const route = useRoute();
const activePanel = ref(0);
const selectedFilters = ref({});

interface Props {
  data: object[];
  attributes?: string[];
  aggregatorNamesList?: string[];
  aggregators?: object;
  aggregateAttrs?: string[];
  defaults?: {
    rows?: string[];
    columns?: string[];
    aggregateValue?: string[];
    aggregateFunction?: string;
  };
  aggregateFunction?: string;
  eventListener?: (
    a: Router,
    b: RouteLocationNormalizedLoaded,
    c: string[],
  ) => {
    clickCallBack: (
      e: any,
      value: any,
      axisAttributes: any,
      pivotData: any,
    ) => void;
  };
}

const props = defineProps<Props>();

const getDisplayedAttributes = computed(() => props.attributes);

const getParsedFiltersForPivotTable = computed(() =>
  Object.fromEntries(
    Object.entries(selectedFilters.value)
      .filter(([, values]) => (values as string[]).length > 0)
      .map(([key, values]) => [
        key,
        Object.fromEntries(
          getUniqueAttributeValues.value[key]
            .filter((value) => !(values as string[]).includes(value))
            .map((value) => [value, true]),
        ),
      ]),
  ),
);

const getAggregateValues = computed(() =>
  props.aggregateAttrs ? props.aggregateAttrs : getDisplayedAttributes.value,
);

const getUniqueAttributeValues = computed(() =>
  getDisplayedAttributes.value.reduce(
    (acc, attr) => ({
      ...acc,
      [attr]: [...new Set(props.data.map((d) => d[attr]))],
    }),
    {} as Record<string, string[]>,
  ),
);

const selectedRows: Ref<string[]> = ref([]);
const removeRows = (item: string) => {
  selectedRows.value = selectedRows.value.filter((v) => v !== item);
};

const selectedCols: Ref<string[]> = ref([]);
const removeCols = (item: string) => {
  selectedCols.value = selectedCols.value.filter((v) => v !== item);
};

const aggregateFunction: Ref<string> = ref("");
const aggregateValue: Ref<string[]> = ref([""]);

onBeforeMount(() => {
  selectedRows.value = props.defaults?.rows ?? [];
  selectedCols.value = props.defaults?.columns ?? [];
  aggregateFunction.value =
    props.defaults?.aggregateFunction ?? props.aggregatorNamesList?.[0] ?? "";
  aggregateValue.value = props.defaults?.aggregateValue ?? [
    getAggregateValues.value?.[0] ?? "",
  ];
});
</script>

<style scoped>
.pivot-wrapper {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 0.75rem;
  width: 100%;
  min-height: 500px;
}

.pivot-controls {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  color: var(--color-text-body);
  background: var(--color-bg-surface);
  border: 1.5px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
}

.panel-toggle {
  display: inline-flex;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 6px;
}

.panel-btn {
  padding: 0.3rem 0.75rem;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.12s ease;
}

.panel-btn:hover {
  color: var(--color-interactive-hover);
}

.panel-btn.active {
  color: var(--color-interactive-hover);
  font-weight: 600;
  background: var(--color-active-bg);
  box-shadow: var(--shadow-active-sm);
}

.attr-panels {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.attr-panel {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.attr-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.125rem;
}

.attr-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.5rem;
  background: var(--color-overlay-subtle);
  border: 1px solid var(--color-border-subtle);
  border-radius: 4px;
  cursor: move;
}

.drag-handle {
  font-size: 0.75rem;
  color: var(--color-border-strong);
  flex-shrink: 0;
}

.attr-name {
  flex: 1;
  font-size: 0.8125rem;
  color: var(--color-text-body);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-btn {
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  color: var(--color-text-subtle);
  font-size: 0.6875rem;
  line-height: 1;
  display: flex;
  align-items: center;
  transition: color 0.12s;
  flex-shrink: 0;
}

.remove-btn:hover {
  color: #ef4444;
}

.attr-empty {
  padding: 0.5rem 0;
  font-size: 0.8125rem;
  text-align: left;
}

.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 340px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.divider {
  height: 1px;
  background: var(--color-border-strong);
  margin: 0.25rem 0;
}

.pivot-output {
  flex: 1;
  min-width: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  background: var(--color-bg-surface);
  border: 1.5px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
}

.table-container {
  width: 100%;
}

.pivot-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1rem;
  text-align: center;
  font-size: 0.9375rem;
  color: var(--color-text-subtle);
}

.empty-state {
  color: var(--color-text-subtle);
}
</style>

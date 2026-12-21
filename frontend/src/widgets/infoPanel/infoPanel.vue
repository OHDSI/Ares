<template>
  <div class="flex flex-row gap-12 px-5">
    <div v-if="props.concept" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-primary-500" type="mdi" :path="mdiIdentifier" />
        <span class="text-lg font-semibold text-primary-500">{{
          props.concept
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.conceptIdentifier") }}
      </p>
    </div>

    <div v-if="props.domain" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-primary-500" type="mdi" :path="mdiTableRow" />
        <span class="text-lg font-semibold text-primary-500">
          {{ props.domain.split("_").join(" ").toUpperCase() }}
        </span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.domainId") }}
      </p>
    </div>

    <div v-if="props.population" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-primary-500" type="mdi" :path="mdiAccountGroup" />
        <span class="text-lg font-semibold text-primary-500">{{
          formatComma(props.population)
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("common.numberOfPeople") }}
      </p>
    </div>

    <div v-if="props.percentPeople" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-primary-500" type="mdi" :path="mdiPercent" />
        <span class="text-lg font-semibold text-primary-500">{{
          formatPercent(props.percentPeople)
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.percentOfPeople") }}
      </p>
    </div>

    <div v-if="props.recordsPerPerson" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-primary-500" type="mdi" :path="mdiTableRow" />
        <span class="text-lg font-semibold text-primary-500">{{
          props.recordsPerPerson
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.recordsPerPerson") }}
      </p>
    </div>

    <div v-if="props.percentValues" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon
          class="text-primary-500"
          type="mdi"
          :path="mdiDatabaseCheckOutline"
        />
        <span class="text-lg font-semibold text-primary-500">{{
          props.percentValues
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.percentWithValues") }}
      </p>
    </div>

    <div
      v-if="props.countFailed"
      class="flex flex-col items-center"
      @click="props.countFailed.action"
    >
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-red-500" type="mdi" :path="mdiDatabaseAlert" />
        <span class="text-lg font-semibold text-red-500">{{
          props.countFailed.value
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.recordsPerPersonFailed") }}
      </p>
    </div>

    <div v-if="props.notStationary" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-red-500" type="mdi" :path="mdiClockAlert" />
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.nonStationary") }}
      </p>
    </div>

    <div v-if="props.proportionSex" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon
          class="text-primary-500"
          type="mdi"
          :path="mdiHumanMaleFemale"
        />
        <span class="text-lg font-semibold text-primary-500">
          {{
            $t("widgets.infoPanel.maleCount", {
              count: formatComma(props.proportionSex.male.count),
            })
          }}
          <span
            class="text-sm font-normal"
            style="color: var(--color-text-subtle)"
            >{{ formatPercent(props.proportionSex.male.pct) }}</span
          >
          &nbsp;·&nbsp;
          {{
            $t("widgets.infoPanel.femaleCount", {
              count: formatComma(props.proportionSex.female.count),
            })
          }}
          <span
            class="text-sm font-normal"
            style="color: var(--color-text-subtle)"
            >{{ formatPercent(props.proportionSex.female.pct) }}</span
          >
        </span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.proportionBySex") }}
      </p>
    </div>

    <div v-if="props.networkPopulation" class="flex flex-col items-center">
      <div class="flex flex-col items-center gap-0.5">
        <svg-icon class="text-primary-500" type="mdi" :path="mdiAccountGroup" />
        <span class="text-lg font-semibold text-primary-500">{{
          props.networkPopulation
        }}</span>
      </div>
      <p
        class="text-xs mt-0.5 text-center"
        style="color: var(--color-text-subtle)"
      >
        {{ $t("widgets.infoPanel.numberOfPeopleInNetwork") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import SvgIcon from "@/shared/ui/svgIcon";
import {
  mdiAccountGroup,
  mdiClockAlert,
  mdiDatabaseAlert,
  mdiDatabaseCheckOutline,
  mdiHumanMaleFemale,
  mdiIdentifier,
  mdiPercent,
  mdiTableRow,
} from "@mdi/js";
import { formatComma, formatPercent } from "@/shared/lib/formatters";

interface Props {
  population?: number;
  domain?: string;
  concept?: string;
  percentPeople?: number;
  recordsPerPerson?: string;
  percentValues?: string;
  proportionSex?: {
    male: { count: number; pct: number };
    female: { count: number; pct: number };
  };
  countFailed?: { value: string; action: () => void };
  notStationary?: boolean;
  networkPopulation?: number;
  networkConceptReport?: () => void;
}

const props = defineProps<Props>();
</script>

<style scoped></style>

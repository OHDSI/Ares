<template>
  <div class="ma-2 pa-4">
    <table id="results">
      <thead>
        <tr>
          <td></td>
          <td colspan="4" class="header text-center">
            {{ $t("reports.release.dataQuality.overview.verification") }}
          </td>
          <td colspan="4" class="header text-center">
            {{ $t("reports.release.dataQuality.overview.validation") }}
          </td>
          <td colspan="4" class="header text-center">
            {{ $t("common.total") }}
          </td>
        </tr>
        <tr>
          <td></td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.pass") }}
          </td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.fail") }}
          </td>
          <td class="subheader text-center">{{ $t("common.total") }}</td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.percentPass") }}
          </td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.pass") }}
          </td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.fail") }}
          </td>
          <td class="subheader text-center">{{ $t("common.total") }}</td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.percentPass") }}
          </td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.pass") }}
          </td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.fail") }}
          </td>
          <td class="subheader text-center">{{ $t("common.total") }}</td>
          <td class="subheader text-center">
            {{ $t("reports.release.dataQuality.overview.percentPass") }}
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="text-left header">
            {{ $t("reports.release.dataQuality.overview.plausibility") }}
          </td>
          <td>
            {{ data.Verification.Plausibility.Pass }}
          </td>
          <td>
            {{ data.Verification.Plausibility.Fail }}
          </td>
          <td>
            {{ data.Verification.Plausibility.Total }}
          </td>
          <td>
            {{
              (
                (data.Verification.Plausibility.Pass /
                  data.Verification.Plausibility.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Validation.Plausibility.Pass }}
          </td>
          <td>
            {{ data.Validation.Plausibility.Fail }}
          </td>
          <td>
            {{ data.Validation.Plausibility.Total }}
          </td>
          <td>
            {{
              (
                (data.Validation.Plausibility.Pass /
                  data.Validation.Plausibility.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Total.Plausibility.Pass }}
          </td>
          <td>
            {{ data.Total.Plausibility.Fail }}
          </td>
          <td>
            {{ data.Total.Plausibility.Total }}
          </td>
          <td>
            {{
              (
                (data.Total.Plausibility.Pass / data.Total.Plausibility.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
        </tr>
        <tr>
          <td class="text-left header">
            {{ $t("reports.release.dataQuality.overview.conformance") }}
          </td>
          <td>
            {{ data.Verification.Conformance.Pass }}
          </td>
          <td>
            {{ data.Verification.Conformance.Fail }}
          </td>
          <td>
            {{ data.Verification.Conformance.Total }}
          </td>
          <td>
            {{
              (
                (data.Verification.Conformance.Pass /
                  data.Verification.Conformance.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Validation.Conformance.Pass }}
          </td>
          <td>
            {{ data.Validation.Conformance.Fail }}
          </td>
          <td>
            {{ data.Validation.Conformance.Total }}
          </td>
          <td>
            {{
              (
                (data.Validation.Conformance.Pass /
                  data.Validation.Conformance.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Total.Conformance.Pass }}
          </td>
          <td>
            {{ data.Total.Conformance.Fail }}
          </td>
          <td>
            {{ data.Total.Conformance.Total }}
          </td>
          <td>
            {{
              (
                (data.Total.Conformance.Pass / data.Total.Conformance.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
        </tr>
        <tr>
          <td class="text-left header">
            {{ $t("reports.release.dataQuality.overview.completeness") }}
          </td>
          <td>
            {{ data.Verification.Completeness.Pass }}
          </td>
          <td>
            {{ data.Verification.Completeness.Fail }}
          </td>
          <td>
            {{ data.Verification.Completeness.Total }}
          </td>
          <td>
            {{
              (
                (data.Verification.Completeness.Pass /
                  data.Verification.Completeness.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Validation.Completeness.Pass }}
          </td>
          <td>
            {{ data.Validation.Completeness.Fail }}
          </td>
          <td>
            {{ data.Validation.Completeness.Total }}
          </td>
          <td>
            {{
              (
                (data.Validation.Completeness.Pass /
                  data.Validation.Completeness.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Total.Completeness.Pass }}
          </td>
          <td>
            {{ data.Total.Completeness.Fail }}
          </td>
          <td>
            {{ data.Total.Completeness.Total }}
          </td>
          <td>
            {{
              (
                (data.Total.Completeness.Pass / data.Total.Completeness.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
        </tr>
        <tr>
          <td class="text-left header">{{ $t("common.total") }}</td>
          <td>
            {{ data.Verification.Total.Pass }}
          </td>
          <td>
            {{ data.Verification.Total.Fail }}
          </td>
          <td>
            {{ data.Verification.Total.Total }}
          </td>
          <td>
            {{
              (
                (data.Verification.Total.Pass / data.Verification.Total.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Validation.Total.Pass }}
          </td>
          <td>
            {{ data.Validation.Total.Fail }}
          </td>
          <td>
            {{ data.Validation.Total.Total }}
          </td>
          <td>
            {{
              (
                (data.Validation.Total.Pass / data.Validation.Total.Total) *
                100
              ).toFixed(1)
            }}%
          </td>
          <td>
            {{ data.Total.Total.Pass }}
          </td>
          <td>
            {{ data.Total.Total.Fail }}
          </td>
          <td>
            {{ data.Total.Total.Total }}
          </td>
          <td>
            {{
              ((data.Total.Total.Pass / data.Total.Total.Total) * 100).toFixed(
                1,
              )
            }}%
          </td>
        </tr>
      </tbody>
    </table>
    <Message v-if="data.version === 2" :closable="false" severity="info">
      <div class="flex flex-col gap-1">
        <i18n-t
          keypath="reports.release.dataQuality.overview.notApplicableSummary"
          tag="p"
          class="font-light"
        >
          <template #notApplicable>
            <span class="font-bold">{{ data.AllNotApplicable }}</span>
          </template>
          <template #passed>
            <span class="font-bold">{{ data.Total.Total.Pass }}</span>
          </template>
        </i18n-t>
        <i18n-t
          keypath="reports.release.dataQuality.overview.errorSummary"
          tag="p"
          class="font-light"
        >
          <template #errors>
            <span class="font-bold">{{ data.AllIsError }}</span>
          </template>
          <template #failed>
            <span class="font-bold">{{ data.Total.Total.Fail }}</span>
          </template>
        </i18n-t>
        <i18n-t
          keypath="reports.release.dataQuality.overview.correctedPassPercent"
          tag="p"
          class="font-light"
        >
          <template #percent>
            <span class="font-bold"
              >{{ data.correctedPassPercent.toFixed(1) }}%</span
            >
          </template>
          <template #ratio>
            <span class="font-bold"
              >{{ data.Total.Total.Pass - data.AllNotApplicable }}/{{
                data.Total.Total.Total - data.AllNotApplicable - data.AllIsError
              }}</span
            >
          </template>
        </i18n-t>
      </div>
    </Message>
    <!--    <v-toolbar density="compact" class="mt-6">-->
    <!--      <ChartActionIcon-->
    <!--        icon="mdi-help-circle"-->
    <!--        tooltip="The Data Quality Overview provides a summary-->
    <!--              of the results of the Data Quality assessment performed by the-->
    <!--              Data Quality Dashboard package."-->
    <!--        @iconClicked="openNewTab(links.getDataQualityDashboardLink())"-->
    <!--      />-->
    <!--    </v-toolbar>-->
  </div>
</template>

<script setup lang="ts">
import { links } from "@/shared/config/links";
import { useStore } from "vuex";
import ChartActionIcon from "@/shared/ui/toggleIcon";
import Message from "primevue/message";
import { openNewTab } from "@/shared/lib/utils";

const store = useStore();

const data = store.getters.getData.derivedResults;
</script>

<style lang="scss" scoped>
td {
  line-height: 30px;
}
table#results {
  width: 100%;
}
table#results tr td.header {
  text-transform: uppercase;
  @apply bg-surface-200 dark:bg-surface-700 #{!important};
}
table#results .subheader {
  text-transform: uppercase;
  @apply bg-surface-200 dark:bg-surface-700 #{!important};
}
table#results {
  border-spacing: 2px;
  border-collapse: separate;
}
table#results td:not(.header, .subheader) {
  font-size: 14px;
  text-align: right;
}
table#results th {
  text-align: left;
}
table#results tbody td {
  padding: 0px 3px 0px 7px;
}
body {
  font-size: 14px;
}
a {
  text-decoration: none;
}
</style>

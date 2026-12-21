<template>
  <div>
    <table class="border-separate border-spacing-y-5 border-spacing-x-10">
      <tbody>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.cdmSourceName") }}
          </td>
          <td>{{ store.getters.getData.cdmSourceName }}</td>
        </tr>
        <tr>
          <td class="font-bold">{{ $t("common.description") }}</td>
          <td>{{ store.getters.getData.sourceDescription }}</td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.licensee") }}
          </td>
          <td>{{ store.getters.getData.cdmHolder }}</td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.sourceReleased") }}
          </td>
          <td>{{ store.getters.getData.sourceReleaseDate }}</td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.cdmVersion") }}
          </td>
          <td>{{ store.getters.getData.cdmVersion }}</td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.dqdVersion") }}
          </td>
          <td>{{ store.getters.getData.dqdVersion }}</td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.vocabularyVersion") }}
          </td>
          <td>{{ store.getters.getData.vocabularyVersion }}</td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.sourceDocumentation") }}
          </td>
          <td class="flex flex-row gap-2">
            <span>
              {{ store.getters.getData.sourceDocumentationReference }}
            </span>
            <a
              :href="store.getters.getData.sourceDocumentationReference"
              target="_blank"
            >
              <i>
                <svg-icon
                  class="text-primary-500"
                  type="mdi"
                  :path="mdiOpenInNew"
                ></svg-icon
              ></i>
            </a>
          </td>
        </tr>
        <tr>
          <td class="font-bold">
            {{ $t("reports.release.dataQuality.metadata.etlReference") }}
          </td>
          <td class="flex flex-row gap-2">
            <span> {{ store.getters.getData.cdmEtlReference }} </span>
            <a :href="store.getters.getData.cdmEtlReference" target="_blank">
              <i>
                <svg-icon
                  class="text-primary-500"
                  type="mdi"
                  :path="mdiOpenInNew"
                ></svg-icon
              ></i>
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { useStore } from "vuex";
import { mdiOpenInNew } from "@mdi/js";
import SvgIcon from "@/shared/ui/svgIcon";

const store = useStore();
</script>

<style scoped></style>

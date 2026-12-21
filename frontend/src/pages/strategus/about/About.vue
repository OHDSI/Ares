<template>
  <div class="intro">
    <h3>{{ $t("strategus.about.studyDescription") }}</h3>
    <p>
      {{ $t("strategus.about.studyDescriptionText") }}
    </p>
  </div>

  <div class="about">
    <h5>{{ $t("strategus.about.aboutThisTool") }}</h5>
  </div>

  <div class="cards">
    <div>{{ $t("common.dataSources") }}</div>
    <div>{{ $t("common.cohorts") }}</div>
    <div>{{ $t("strategus.shared.characterization") }}</div>
    <div>{{ $t("strategus.about.cohortDiagnostics") }}</div>
    <div>{{ $t("strategus.about.patientPrediction") }}</div>

    <!-- Each card is a link to a specific module description on the OHDSI shiny modules site    -->
  </div>
</template>

<script setup lang="ts"></script>

<style scoped></style>

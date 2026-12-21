<template>
  <div v-if="options.length > 1" class="flex flex-col gap-2">
    <span class="field-label">{{ $t("settings.language.label") }}</span>
    <Dropdown
      v-model="selected"
      :options="options"
      option-label="label"
      option-value="code"
    />
  </div>
</template>

<script setup lang="ts">
import Dropdown from "primevue/dropdown";
import { computed } from "vue";
import { useStore } from "vuex";
import { SET_LANGUAGE } from "@/widgets/settings/model/store/actions.type";
import {
  availableLanguages,
  currentLanguage,
  languageName,
} from "@/shared/i18n";

const store = useStore();

// One entry per file in src/locales/.
const options = availableLanguages.map((code) => ({
  code,
  label: languageName(code),
}));

// The language is chosen when the page loads (report configs and chart specs
// read it then), so a change is saved and the page reloaded.
const selected = computed({
  get: () => currentLanguage,
  set: (code: string) => {
    if (code === currentLanguage) return;
    store.dispatch(SET_LANGUAGE, code).then(() => window.location.reload());
  },
});
</script>

<style scoped>
.field-label {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--color-text-label);
}
</style>

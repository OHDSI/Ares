<template>
  <Transition name="bh-fade">
    <div v-if="loaderState !== 'idle'" class="section">
      <BlackHoleLoader
        :state="loaderState"
        :text="text ?? $t('strategus.characterization.computing')"
      />
    </div>
  </Transition>
</template>

<script setup>
import BlackHoleLoader from "@/shared/ui/blackHoleLoader";

defineProps({
  loaderState: {
    type: String,
    default: "idle",
    validator: (v) => ["idle", "loading", "success", "error"].includes(v),
  },
  text: {
    type: String,
    default: undefined,
  },
});
</script>

<style scoped>
@import "../styles.css";

.bh-fade-enter-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.bh-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.bh-fade-leave-active {
  transition: opacity 0.22s ease;
}

.bh-fade-leave-to {
  opacity: 0;
}
</style>

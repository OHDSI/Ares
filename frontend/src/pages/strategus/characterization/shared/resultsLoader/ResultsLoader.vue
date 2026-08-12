<template>
  <Transition name="bh-fade">
    <div v-if="loaderState !== 'idle'" class="section">
      <BlackHoleLoader :state="loaderState" :text="text" />
      <div v-if="steps.length" class="job-progress">
        <div class="job-progress-bar">
          <div
            class="job-progress-fill"
            :style="{ width: Math.round(progress * 100) + '%' }"
          />
        </div>
        <div class="job-progress-status">
          <span class="job-progress-step">
            <i
              v-if="currentStep?.status === 'error'"
              class="pi pi-times job-progress-icon job-progress-icon-error"
            />
            <i v-else class="pi pi-spin pi-spinner job-progress-icon" />
            {{ currentStep?.label }}
          </span>
          <span class="job-progress-count"
            >{{ doneCount }}/{{ steps.length }}</span
          >
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from "vue";
import BlackHoleLoader from "@/shared/ui/blackHoleLoader";

const props = defineProps({
  loaderState: {
    type: String,
    default: "idle",
    validator: (v) => ["idle", "loading", "success", "error"].includes(v),
  },
  text: {
    type: String,
    default: "Computing...",
  },
  steps: {
    type: Array,
    default: () => [],
  },
  progress: {
    type: Number,
    default: 0,
  },
});

const currentStep = computed(() => {
  const { steps } = props;
  return (
    steps.find((s) => s.status === "error") ??
    steps.find((s) => s.status === "running") ??
    steps.find((s) => s.status === "pending") ??
    steps[steps.length - 1] ??
    null
  );
});

const doneCount = computed(
  () => props.steps.filter((s) => s.status === "done").length,
);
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

.job-progress {
  max-width: 280px;
  margin: 0.625rem auto 0;
}

.job-progress-bar {
  height: 3px;
  border-radius: 2px;
  background: var(--color-border);
  overflow: hidden;
}

.job-progress-fill {
  height: 100%;
  background: var(--color-interactive-hover);
  transition: width 0.25s ease;
}

.job-progress-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.375rem;
  font-size: 0.6875rem;
  color: var(--color-text-subtle);
}

.job-progress-step {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.job-progress-icon {
  flex-shrink: 0;
  font-size: 0.625rem;
  color: var(--color-interactive-hover);
}

.job-progress-icon-error {
  color: #ef4444;
}

.job-progress-count {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
</style>

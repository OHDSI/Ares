<template>
  <Transition name="bh-fade">
    <div v-if="loaderState !== 'idle'" class="section">
      <BlackHoleLoader :state="loaderState" :text="statusText" />
      <div
        v-if="steps.length"
        class="job-progress"
        :class="{ 'job-progress-done': loaderState === 'success' }"
      >
        <div class="job-progress-bar">
          <span
            v-for="step in orderedSteps"
            :key="step.label"
            :class="[
              'job-progress-segment',
              'job-progress-segment-' + step.status,
            ]"
          />
        </div>
        <span class="job-progress-count"
          >{{ doneCount }} / {{ steps.length }}</span
        >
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

const statusText = computed(() => currentStep.value?.label ?? props.text);

// Parallel steps can finish out of order (e.g. step 3 before step 2),
// which would otherwise leave a "hole" mid-bar instead of a contiguous
// fill. Render by status rather than declaration order so done segments
// always cluster left and pending ones stay right.
const STATUS_ORDER = { done: 0, running: 1, error: 1, pending: 2 };
const orderedSteps = computed(() =>
  [...props.steps].sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
  ),
);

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
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: 200px;
  margin: -1.5rem auto 0;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.job-progress-done {
  opacity: 0;
}

.job-progress-bar {
  flex: 1;
  display: flex;
  gap: 3px;
}

.job-progress-segment {
  position: relative;
  flex: 1;
  height: 6px;
  background: var(--color-border);
  clip-path: polygon(3px 0%, 100% 0%, calc(100% - 3px) 100%, 0% 100%);
  transition: background 0.2s ease;
}

.job-progress-segment-done {
  background: var(--color-interactive-hover);
}

.job-progress-segment-running::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--color-interactive-hover);
  animation: job-progress-pulse 1.1s ease-in-out infinite;
}

.job-progress-segment-error {
  background: #ef4444;
}

@keyframes job-progress-pulse {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 1;
  }
}

.job-progress-count {
  flex-shrink: 0;
  font-size: 0.625rem;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}
</style>

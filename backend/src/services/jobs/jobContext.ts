import { AsyncLocalStorage } from "async_hooks";
import { getJob } from "./jobStore.js";

const jobIdContext = new AsyncLocalStorage<string>();

// Dev
const STEP_DELAY_MS = parseInt(process.env["JOB_STEP_DELAY_MS"] ?? "0", 10);

export function withJob<T>(jobId: string, fn: () => Promise<T>): Promise<T> {
  return jobIdContext.run(jobId, fn);
}

export async function withStep<T>(
  label: string,
  fn: () => Promise<T>,
): Promise<T> {
  const jobId = jobIdContext.getStore();
  const job = jobId ? getJob(jobId) : undefined;
  const step = job?.steps.find((s) => s.label === label);
  if (step) {
    step.status = "running";
    if (STEP_DELAY_MS > 0) {
      // Jittered so steps run in parallel (Promise.all) don't all wake up
      // and fire their queries in the same tick, which would otherwise
      // make them appear to resolve simultaneously despite being tracked
      // independently.
      const jitteredDelay = STEP_DELAY_MS * (0.5 + Math.random());
      await new Promise((resolve) => setTimeout(resolve, jitteredDelay));
    }
  }

  try {
    const result = await fn();
    if (step) step.status = "done";
    return result;
  } catch (e) {
    if (step) step.status = "error";
    throw e;
  }
}

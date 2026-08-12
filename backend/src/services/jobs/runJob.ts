import logger from "#utils/logger.js";
import { withJob } from "./jobContext.js";
import { completeJob, failJob } from "./jobStore.js";

export function runJob<T>(jobId: string, fn: () => Promise<T>): void {
  withJob(jobId, fn)
    .then((result) => completeJob(jobId, result))
    .catch((e) => {
      const message = e instanceof Error ? e.message : String(e);
      logger.error(`job ${jobId} failed: ${message}`);
      failJob(jobId, message);
    });
}

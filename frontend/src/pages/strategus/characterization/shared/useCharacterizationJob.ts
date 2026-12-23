import { ref, onUnmounted } from "vue";
import { StrategusService } from "@/shared/api/aresApi/services/strategusService";

export type JobStepStatus = "pending" | "running" | "done" | "error";

export interface JobStep {
  label: string;
  status: JobStepStatus;
}

interface JobStartResponse {
  data: { jobId: string };
}

interface JobStatusResponse {
  data: {
    status: "running" | "done" | "error";
    steps: JobStep[];
    progress: number;
    result?: unknown;
    error?: string;
  };
}

const POLL_INTERVAL_MS = 400;

export function useCharacterizationJob() {
  const steps = ref<JobStep[]>([]);
  const progress = ref(0);
  let timer: ReturnType<typeof setInterval> | null = null;
  let currentRun = 0;

  function stop(): void {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function cancel(): void {
    currentRun++;
    stop();
  }

  function run<T>(start: () => Promise<JobStartResponse>): Promise<T> {
    cancel();
    const runId = currentRun;
    const isCurrent = () => runId === currentRun;
    steps.value = [];
    progress.value = 0;

    return new Promise<T>((resolve, reject) => {
      const fail = (error: unknown): void => {
        if (!isCurrent()) return;
        stop();
        reject(error);
      };

      const poll = async (jobId: string): Promise<void> => {
        try {
          const res = (await StrategusService.characterization.getJobStatus(
            jobId,
          )) as JobStatusResponse;
          if (!isCurrent()) return;
          const job = res.data;
          steps.value = job.steps;
          progress.value = job.progress;
          if (job.status === "done") {
            stop();
            resolve(job.result as T);
          } else if (job.status === "error") {
            fail(new Error(job.error ?? "Job failed"));
          }
        } catch (e) {
          fail(e);
        }
      };

      start().then(({ data: { jobId } }) => {
        if (!isCurrent()) return;
        timer = setInterval(() => poll(jobId), POLL_INTERVAL_MS);
        poll(jobId);
      }, fail);
    });
  }

  onUnmounted(cancel);

  return { steps, progress, run };
}

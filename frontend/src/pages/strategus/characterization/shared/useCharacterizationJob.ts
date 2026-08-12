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

  function stop(): void {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  async function run<T>(start: () => Promise<JobStartResponse>): Promise<T> {
    stop();
    steps.value = [];
    progress.value = 0;

    const startRes = await start();
    const jobId = startRes.data.jobId;

    return new Promise<T>((resolve, reject) => {
      const poll = async (): Promise<void> => {
        try {
          const res = (await StrategusService.characterization.getJobStatus(
            jobId,
          )) as JobStatusResponse;
          const job = res.data;
          steps.value = job.steps;
          progress.value = job.progress;
          if (job.status === "done") {
            stop();
            resolve(job.result as T);
          } else if (job.status === "error") {
            stop();
            reject(new Error(job.error ?? "Job failed"));
          }
        } catch (e) {
          stop();
          reject(e);
        }
      };
      timer = setInterval(poll, POLL_INTERVAL_MS);
      poll();
    });
  }

  onUnmounted(stop);

  return { steps, progress, run };
}

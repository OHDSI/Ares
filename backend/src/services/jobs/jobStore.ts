import { randomUUID } from "crypto";

export type StepStatus = "pending" | "running" | "done" | "error";

export interface JobStep {
  label: string;
  status: StepStatus;
}

export interface Job {
  id: string;
  status: "running" | "done" | "error";
  steps: JobStep[];
  result?: unknown;
  error?: string;
  createdAt: number;
}

const jobs = new Map<string, Job>();
const JOB_TTL_MS = 5 * 60 * 1000;

function sweep(): void {
  const now = Date.now();
  for (const [id, job] of jobs) {
    if (job.status !== "running" && now - job.createdAt > JOB_TTL_MS) {
      jobs.delete(id);
    }
  }
}

export function createJob(stepLabels: string[]): Job {
  sweep();
  const job: Job = {
    id: randomUUID(),
    status: "running",
    steps: stepLabels.map((label) => ({ label, status: "pending" })),
    createdAt: Date.now(),
  };
  jobs.set(job.id, job);
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function completeJob(id: string, result: unknown): void {
  const job = jobs.get(id);
  if (!job) return;
  for (const step of job.steps) {
    if (step.status !== "error") step.status = "done";
  }
  job.status = "done";
  job.result = result;
}

export function failJob(id: string, error: string): void {
  const job = jobs.get(id);
  if (!job) return;
  for (const step of job.steps) {
    if (step.status === "running") step.status = "error";
  }
  job.status = "error";
  job.error = error;
}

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
  finishedAt?: number;
}

const jobs = new Map<string, Job>();
const JOB_TTL_MS = 5 * 60 * 1000;

function sweep(): void {
  const now = Date.now();
  for (const [id, job] of jobs) {
    if (job.finishedAt !== undefined && now - job.finishedAt > JOB_TTL_MS) {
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
  job.finishedAt = Date.now();
  job.result = result;
}

export function failJob(id: string, error: string): void {
  const job = jobs.get(id);
  if (!job) return;
  for (const step of job.steps) {
    if (step.status === "running") step.status = "error";
  }
  job.status = "error";
  job.finishedAt = Date.now();
  job.error = error;
}

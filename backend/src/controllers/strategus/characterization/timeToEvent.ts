import { getAdapter } from "./adapters/registry.js";
import type {
  TimeToEventOptions,
  TimeToEventResult,
  TimeToEventSourceRow,
} from "#types/index.js";

export async function getTimeToEvent(
  options: TimeToEventOptions,
): Promise<TimeToEventResult[]> {
  return (await getAdapter(options.schema)).getTimeToEvent(options);
}

export async function getTimeToEventSources(
  options: TimeToEventOptions,
): Promise<TimeToEventSourceRow[]> {
  return (await getAdapter(options.schema)).getTimeToEventSources(options);
}

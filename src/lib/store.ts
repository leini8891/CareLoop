// In-memory check-in store for the hackathon demo.
// Survives Next.js hot reload via globalThis; resets when the server restarts.
// Backend teammate can swap this for a real DB behind the same two functions.

import type { CheckinResult } from "./types";

export type FallResponse = "pending" | "no_response" | "responded";

const g = globalThis as unknown as {
  __careloopCheckins?: Map<string, CheckinResult[]>;
  __careloopFallResponse?: Map<string, FallResponse>;
};
if (!g.__careloopCheckins) g.__careloopCheckins = new Map();
if (!g.__careloopFallResponse) g.__careloopFallResponse = new Map();
const checkins = g.__careloopCheckins;
const fallResponses = g.__careloopFallResponse;

export function saveCheckin(result: CheckinResult): void {
  const list = checkins.get(result.profile_id) ?? [];
  list.push(result);
  checkins.set(result.profile_id, list);
  // Completing a check-in is itself a response to any pending fall prompt.
  fallResponses.set(result.profile_id, "responded");
}

export function latestCheckin(profileId: string): CheckinResult | null {
  const list = checkins.get(profileId);
  return list?.length ? list[list.length - 1] : null;
}

export function checkinHistory(profileId: string): CheckinResult[] {
  return [...(checkins.get(profileId) ?? [])];
}

// Fall-prompt response status drives the no-response escalation demo (PRD §7.4).
// Unset means "no override" — the API defaults it to "pending" for profiles
// that have a wearable fall event.
export function setFallResponse(profileId: string, status: FallResponse): void {
  fallResponses.set(profileId, status);
}

export function getFallResponse(profileId: string): FallResponse | undefined {
  return fallResponses.get(profileId);
}

// Reset demo state (used by the caregiver demo controls).
export function resetDemo(): void {
  checkins.clear();
  fallResponses.clear();
}

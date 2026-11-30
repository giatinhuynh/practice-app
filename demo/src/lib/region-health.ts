import { statusTotals, type EventStatus, type NetworkEvent } from "./events";

export type RegionHealth = Readonly<{
  region: string;
  status: EventStatus;
  counts: Readonly<Record<EventStatus, number>>;
}>;

// Regions come from the events themselves, so no event can be left off the map.
export function summariseRegions(events: readonly NetworkEvent[]): readonly RegionHealth[] {
  const regions = [...new Set(events.map((event) => event.region))];
  return regions.map((region) => {
    // One group per region: the status is read from the same counts that are displayed.
    const counts = statusTotals(events.filter((event) => event.region === region));
    const status = counts.Offline > 0 ? "Offline" : counts.Degraded > 0 ? "Degraded" : "Healthy";
    return { region, status, counts };
  });
}

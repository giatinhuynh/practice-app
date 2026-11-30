import { describe, expect, it } from "vitest";
import { events, type EventStatus, type NetworkEvent } from "./events";
import { summariseRegions } from "./region-health";

describe("region health", () => {
  it("summarises the 4 fixture regions in first-seen order", () => {
    expect(summariseRegions(events)).toEqual([
      { region: "Melbourne", status: "Offline", counts: { Healthy: 2, Degraded: 1, Offline: 1 } },
      { region: "Geelong", status: "Offline", counts: { Healthy: 2, Degraded: 0, Offline: 1 } },
      { region: "Ballarat", status: "Degraded", counts: { Healthy: 1, Degraded: 1, Offline: 0 } },
      { region: "Bendigo", status: "Offline", counts: { Healthy: 1, Degraded: 1, Offline: 1 } },
    ]);
  });

  // One event per status, all in one region.
  const sample = (...mix: EventStatus[]): NetworkEvent[] => mix.map((status, index) => ({ ...events[0], id: `T-${index}`, status }));

  it.each([
    [["Healthy", "Healthy"], "Healthy"],
    [["Healthy", "Degraded"], "Degraded"],
    [["Degraded", "Healthy"], "Degraded"],
    [["Offline", "Degraded", "Healthy"], "Offline"],
    [["Healthy", "Degraded", "Offline"], "Offline"],
    [["Degraded", "Offline", "Healthy"], "Offline"],
    [["Healthy", "Healthy", "Healthy", "Healthy", "Offline"], "Offline"],
  ] as const)("gives %j the overall status %s", (mix, expected) => {
    expect(summariseRegions(sample(...mix))[0].status).toBe(expected);
  });

  it("follows a change to a single event", () => {
    const changed = events.map((event) => (event.id === "EVT-008" ? { ...event, status: "Offline" as const } : event));
    expect(summariseRegions(changed).find((summary) => summary.region === "Ballarat")).toEqual({ region: "Ballarat", status: "Offline", counts: { Healthy: 1, Degraded: 0, Offline: 1 } });
  });

  it("gives an unexpected region its own entry, so no event is dropped", () => {
    const source = [...events, { ...events[0], id: "T-new", region: "Melborne", status: "Offline" as const }];
    const summaries = summariseRegions(source);
    expect(summaries.at(-1)).toEqual({ region: "Melborne", status: "Offline", counts: { Healthy: 0, Degraded: 0, Offline: 1 } });
    const counted = summaries.reduce((sum, { counts }) => sum + counts.Healthy + counts.Degraded + counts.Offline, 0);
    expect(counted).toBe(source.length);
  });

  it("shows no regions when there are no events", () => {
    expect(summariseRegions([])).toEqual([]);
  });
});

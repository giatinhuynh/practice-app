import { statuses, type EventStatus, type NetworkEvent } from "../lib/events";
import { summariseRegions } from "../lib/region-health";

// A different outline for each status, so they can be told apart without colour.
const iconPaths: Record<EventStatus, string> = {
  Healthy: "M8 1.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13ZM5 8.2l2 2L11 6",
  Degraded: "M8 2L15 14H1ZM8 6.5v3.5M8 12v.1",
  Offline: "M5 1.5h6L14.5 5v6L11 14.5H5L1.5 11V5ZM5.5 5.5l5 5M10.5 5.5l-5 5",
};

function StatusIcon({ status }: { status: EventStatus }) {
  return <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[status]} /></svg>;
}

// Takes every event, never the filtered rows: a filter must not hide an outage.
export function HealthMap({ events }: { events: readonly NetworkEvent[] }) {
  return <section className="health-map" aria-labelledby="health-map-heading">
    <h2 id="health-map-heading">Network health map</h2>
    <p>Each region shows its worst event status across all events. The list filter does not change it.</p>
    <ul className="region-grid">{summariseRegions(events).map(({ region, status, counts }) => {
      const breakdown = statuses.map((name) => `${counts[name]} ${name.toLowerCase()}`);
      return <li key={region}>
        <div className={`region-tile ${status.toLowerCase()}`} role="group" tabIndex={0} aria-label={`${region}: ${status}. ${breakdown.join(", ")}`}>
          <h3>{region}</h3>
          <span className={`status-badge ${status.toLowerCase()}`}><StatusIcon status={status} />{status}</span>
          <ul className="region-counts">{breakdown.map((text) => <li key={text}>{text}</li>)}</ul>
        </div>
      </li>;
    })}</ul>
  </section>;
}

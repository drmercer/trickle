import {ม, styled, Div, Span} from "@hydrophobefireman/kit@latest/components/all.js";

// Techstyle UI object (simplified for this example)
const UI = {
  // Card class for panel styling
  card: "p-2 m-2 border rounded shadow",
  // Text styling
  monoText: "font-mono text-xs", // For preformatted JSON
  summaryText: "cursor-pointer font-semibold",
};

interface EventData {
  type: string;
  data: any;
  // Add other potential event fields if known, e.g., timestamp
}

interface OutputPanelProps {
  events: EventData[];
}

export default function OutputPanel({ events }: OutputPanelProps) {
  return (
    <Div class={UI.card + " overflow-y-auto"} style={{maxHeight: "calc(100vh - 120px)"}}>
      <Span class="text-lg font-semibold block mb-2">Output Events</Span>
      {events.length === 0 && <Span class="text-gray-500">No events yet.</Span>}
      {events.map((event, i) => (
        <details key={i} class="mb-2 border-b pb-2">
          <summary class={UI.summaryText}>
            Event {i + 1}: {event.type || "Unknown Event"}
          </summary>
          <pre class={UI.monoText + " p-2 bg-gray-100 rounded mt-1"}>
            {JSON.stringify(event.data, null, 2)}
          </pre>
        </details>
      ))}
    </Div>
  );
}

import {ม, styled, Div, Span, Button, Input} from "@hydrophobefireman/kit@latest/components/all.js";
import {useEffect, useRef, useState}                            from "@hydrophobefireman/ui-lib@latest";
import ExtensionFramePanel from "./ExtensionFramePanel.js";
import OutputPanel from "./OutputPanel.js";
import InputPanel from "./InputPanel.js";


// Techstyle UI object (simplified for this example)
const UI = {
  // Card class for panel styling
  card: "p-2 m-2 border rounded shadow",
  // Flex container for side-by-side layout
  flexRow: "flex flex-row",
  flexCol: "flex flex-col", // For content within cards if needed
  // Flex grow utilities for panel sizing
  flexGrow1: "flex-grow", // Takes up available space
};

export default function ExtensionSandboxRoot() {
  const [url, setUrl] = useState("https://example.com"); // Default URL for the iframe
  const [events, setEvents] = useState([
    { type: "Load", data: { message: "Extension loaded" } },
    { type: "Click", data: { x: 10, y: 20 } },
  ]); // Placeholder events
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleReload = () => {
    if (iframeRef.current) {
      iframeRef.current.src = url; // Resetting src to reload
    }
  };

  const setIframe = (el: HTMLIFrameElement) => {
    iframeRef.current = el;
  }

  return (
    <Div class={UI.flexRow + " gap-2"}>
      <Div class={UI.flexGrow1}>
        <ExtensionFramePanel url={url} setUrl={setUrl} setIframeRef={setIframe} />
      </Div>
      <Div class={UI.flexGrow1}>
        <OutputPanel events={events} />
      </Div>
      <Div class={UI.flexGrow1}>
        <InputPanel onReload={handleReload} />
      </Div>
    </Div>
  );
}

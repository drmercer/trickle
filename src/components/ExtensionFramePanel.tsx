import {ม, styled, Div, Span, Button, Input} from "@hydrophobefireman/kit@latest/components/all.js";
import {useEffect, useRef, useState}                            from "@hydrophobefireman/ui-lib@latest";

// Techstyle UI object (simplified for this example)
const UI = {
  // Card class for panel styling
  card: "p-2 m-2 border rounded shadow",
};

interface ExtensionFramePanelProps {
  url: string;
																			setUrl: (url: string) => void;
  setIframeRef: (el: HTMLIFrameElement | null) => void;
}

export default function ExtensionFramePanel({ url, setUrl, setIframeRef }: ExtensionFramePanelProps) {
  return (
    <Div class={UI.card}>
      <Input label="Extension URL" value={url} onInput={e => setUrl(e.currentTarget.value)} placeholder="Enter extension URL (e.g., https://example.com)" />
      <iframe
        ref={setIframeRef}
        src={url}
        style={{width: "100%", height: "calc(100vh - 200px)", border: "1px solid #ccc", marginTop: "0.5rem"}}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals" // Basic sandbox attributes
      />
    </Div>
  );
}

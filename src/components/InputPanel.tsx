import {ม, styled, Div, Span, Button} from "@hydrophobefireman/kit@latest/components/all.js";

// Techstyle UI object (simplified for this example)
const UI = {
  // Card class for panel styling
  card: "p-2 m-2 border rounded shadow",
  // Button style
  buttonPrimary: "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded",
};

interface InputPanelProps {
  onReload: () => void;
  // Will add more props later for other input controls
}

export default function InputPanel({ onReload }: InputPanelProps) {
  return (
    <Div class={UI.card}>
      <Span class="text-lg font-semibold block mb-2">Controls</Span>
      <Button class={UI.buttonPrimary} onClick={onReload}>
        Reload Extension
      </Button>
      {/* More buttons/inputs will be added here later */}
    </Div>
  );
}

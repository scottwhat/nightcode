import { createCliRenderer, TextAttributes } from "@opentui/core";
import { createRoot } from "@opentui/react";
import { Header } from "./components/header";
import { StatusBar } from "./components/status-bar";
import { InputBar } from "./components/input-bar";

function App() {
  return (
    <box
      alignItems="center"
      justifyContent="center"
      backgroundColor="black"
      width="100%"
      height="100%"
      gap={2}
    >
      <Header />
      <box width="100%"  maxWidth={80} paddingX={2} >
        <InputBar onSubmit={() => {}} />
      </box>
    </box>
  );
}

const renderer = await createCliRenderer({
  targetFPS: 60,
  exitOnCtrlC: true,
});
createRoot(renderer).render(<App />);

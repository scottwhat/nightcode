import { StatusBar } from "./status-bar";
import type { KeyBinding } from "@opentui/core";

// import { TextAttributes, KeyBindings } from "@opentui/core";

type Props = {
    onSubmit: (value: string) => void;
    disabled?: boolean;
}

export const TEXTAREA_KEY_BINDINGS: KeyBinding[] = [
    { name: "return", action: "submit" },
    { name: "enter", action: "submit" },
    { name: "return", shift: true, action: "newline" },
    { name: "enter", shift: true, action: "newline" },
];

export function InputBar({ onSubmit, disabled=false }: Props) {
    return (
        <box width="100%" >
            <box border={["left"]}
            borderColor="cyan"
            width="100%"
            >
                <box
                    position="relative"
                    justifyContent="center"
                    paddingX={2}
                    paddingY={1}
                    backgroundColor="#1A1A24"
                    width="100%"
                    gap={1}>
                    <textarea 
                    keyBindings={TEXTAREA_KEY_BINDINGS}
                    focused={!disabled} placeholder="Ask anything... " />
                    <StatusBar />
                </box>
            </box>
        </box>
    );
}

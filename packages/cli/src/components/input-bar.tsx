import { CommandMenu } from "./command-menu";
import type { Command } from "./command-menu/types";
import { StatusBar } from "./status-bar";
import type { KeyBinding } from "@opentui/core";
import { useRef, useCallback, useEffect, useState } from "react";
import type { TextareaRenderable } from "@opentui/core";
import { useCommandMenu } from "./command-menu/use-command-menu";
import { useRenderer } from "@opentui/react";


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

        const textareaRef = useRef<TextareaRenderable>(null);
        const onSubmitRef = useRef< () => void >(() => {}); 
        const renderer = useRenderer();

        
  const {
    showCommandMenu,
    commandQuery,
    selectedIndex,
    scrollRef,
    handleContentChange,
    resolveCommand,
    setSelectedIndex,
  } = useCommandMenu();

  const handleCommand = useCallback((command: Command | undefined) => { 

    const textarea = textareaRef.current;
    if (!textarea || !command)  return;

    textarea.setText("")

    if (command.action) {
        command.action({
            exit: () => {
                renderer.destroy();
            }
        })} 
        
        else {
            textarea.insertText(command.value + "");
        }
            
  }, [])


  
  const handleTextareaContentChange = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const text = textarea.plainText;

    handleContentChange(textarea.plainText);
    // syncMentionMenu(text, textarea.cursorOffset);
//   }, [handleContentChange, syncMentionMenu]);
  }, [handleContentChange]);


    const handleCommandExecute = useCallback(
    (index: number) => {
      const command = resolveCommand(index);
      handleCommand(command);
    },
    [resolveCommand, handleCommand],
  );

  const handleSubmit = useCallback(() => {

    if (disabled) return;

    const textarea = textareaRef.current;
    if (!textarea) return;

    const text = textarea.plainText.trim();
    if (text.length === 0) return;


    onSubmit(text);


  }, [disabled, onSubmit]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.onSubmit = () => {
      onSubmitRef.current();
    };
  }, []);

  onSubmitRef.current = () => {
    if (disabled) return;

    if (showCommandMenu) {
      const command = resolveCommand(selectedIndex);
      handleCommand(command);
      return;
    }

    // if (showMentionMenu) {
    //   const candidate = mentionCandidates[mentionSelectedIndex];
    //   if (candidate) {
    //     handleMentionExecute(mentionSelectedIndex);
    //     return;
    //   }
    // }

    handleSubmit();
  };

    return (
        <box width="100%" >
            <box border={["left"]}
            borderColor="cyan"
            width="100%"
            >
               
                {showCommandMenu && (
                    <box
                        position="absolute"
                        bottom="100%"
                        left={0}
                        width="100%"
                        backgroundColor="#1A1A24"
                        zIndex={10}
                    >
                        <CommandMenu 
                        query="" 
                        selectedIndex={selectedIndex}
                        scrollRef={scrollRef}
                        onSelect={(index) => setSelectedIndex(index)}
                        // onExecute={(command) => onSubmit(command)}
                        />
                    </box>
                )}
                
                    <textarea 
                    ref={textareaRef}
                    keyBindings={TEXTAREA_KEY_BINDINGS}
                    onContentChange={handleTextareaContentChange}
                    focused={!disabled} placeholder="Ask anything... " />
                    <StatusBar />
                </box>
            </box>
        
    );
}

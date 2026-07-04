

export type CommandContext = {
  exit: () => void;
  // Add any other properties or methods that you want to expose to the command actions
};

export type Command = {
    name: string;
    description: string;
    value: string;
    action?: (ctx: CommandContext) => void; 
}
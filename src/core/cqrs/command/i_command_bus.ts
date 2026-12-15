import { ICommand } from "./i_command";
import { ICommandHandler } from "./i_command_handler";

export type CommandConstructor<TCommand extends ICommand<any>> = new (
  ...args: any[]
) => TCommand;

export type CommandResult<TCommand extends ICommand<any>> =
  TCommand extends ICommand<infer TResult> ? TResult : never;

/** Narrow contract for features: they can only run commands. */
export interface ICommandDispatcher {
  execute<TCommand extends ICommand<any>>(
    command: TCommand,
  ): Promise<CommandResult<TCommand>>;
}

/** Full contract, used by bootstrap and tests. */
export interface ICommandBus extends ICommandDispatcher {
  register<TCommand extends ICommand<TResult>, TResult>(
    command: CommandConstructor<TCommand>,
    handler: ICommandHandler<TCommand, TResult>,
  ): void;

  has<TCommand extends ICommand<any>>(
    command: CommandConstructor<TCommand>,
  ): boolean;

  unregister<TCommand extends ICommand<any>>(
    command: CommandConstructor<TCommand>,
  ): void;

  clear(): void;

  readonly registeredCommands: string[];
}

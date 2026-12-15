import type { ILockable } from "../i_lockable";
import type { ICommand } from "./i_command";
import type { ICommandHandler } from "./i_command_handler";
import type {
  CommandConstructor,
  CommandResult,
  ICommandBus,
} from "./i_command_bus";

export class CommandBus implements ICommandBus, ILockable {
  private readonly handlers = new Map<
    CommandConstructor<any>,
    ICommandHandler<any, any>
  >();

  private locked = false;

  /**
   * Locks the bus after all command handlers
   * have been registered during application bootstrap.
   */
  lock(): void {
    this.locked = true;
  }

  /**
   * Indicates whether the CommandBus is locked.
   */
  get isLocked(): boolean {
    return this.locked;
  }

  /**
   * Prevents registry modifications after bootstrap.
   */
  private assertNotLocked(action: string): void {
    if (this.locked) {
      throw new Error(
        `CommandBus is locked: cannot ${action} after bootstrap.`,
      );
    }
  }

  /**
   * Registers a command handler.
   */
  register<TCommand extends ICommand<TResult>, TResult>(
    command: CommandConstructor<TCommand>,
    handler: ICommandHandler<TCommand, TResult>,
  ): void {
    this.assertNotLocked("register a handler");

    if (typeof command !== "function") {
      throw new Error("register: command must be a class constructor.");
    }

    if (!handler || typeof handler.handle !== "function") {
      throw new Error(
        `register: handler for ${command.name} must implement handle().`,
      );
    }

    if (this.handlers.has(command)) {
      throw new Error(
        `Command handler already registered for: ${command.name}`,
      );
    }

    /**
     * Capture and bind the handler method.
     * This preserves its original `this` context.
     */
    const handle = handler.handle.bind(handler);

    const safeHandler: ICommandHandler<TCommand, TResult> = Object.freeze({
      handle: (cmd: TCommand) => handle(cmd),
    });

    this.handlers.set(command, safeHandler);
  }

  /**
   * Executes a command using its registered handler.
   */
  async execute<TCommand extends ICommand<any>>(
    command: TCommand,
  ): Promise<CommandResult<TCommand>> {
    if (command === null || typeof command !== "object") {
      throw new Error("execute: command must be an object.");
    }

    /**
     * Retrieve the constructor from the actual prototype,
     * rather than trusting a potentially overridden
     * command.constructor property.
     */
    const prototype = Object.getPrototypeOf(command);

    const commandType = prototype?.constructor as
      | CommandConstructor<TCommand>
      | undefined;

    if (typeof commandType !== "function") {
      throw new Error("execute: unable to determine command constructor.");
    }

    /**
     * Verify that the supplied object is an instance
     * of the detected command class.
     */
    if (!(command instanceof commandType)) {
      throw new Error("execute: invalid command instance.");
    }

    const handler = this.handlers.get(commandType) as
      | ICommandHandler<TCommand, CommandResult<TCommand>>
      | undefined;

    if (!handler) {
      throw new Error(`No handler registered for command: ${commandType.name}`);
    }

    return handler.handle(command);
  }

  /**
   * Checks whether a command handler is registered.
   */
  has<TCommand extends ICommand<any>>(
    command: CommandConstructor<TCommand>,
  ): boolean {
    return this.handlers.has(command);
  }

  /**
   * Removes a registered command handler.
   */
  unregister<TCommand extends ICommand<any>>(
    command: CommandConstructor<TCommand>,
  ): void {
    this.assertNotLocked("unregister a handler");

    if (!this.handlers.has(command)) {
      throw new Error(`No handler registered for command: ${command.name}`);
    }

    this.handlers.delete(command);
  }

  /**
   * Removes all registered command handlers.
   */
  clear(): void {
    this.assertNotLocked("clear handlers");

    this.handlers.clear();
  }

  /**
   * Returns registered command names.
   * Intended for debugging and logging only.
   */
  get registeredCommands(): string[] {
    return Array.from(this.handlers.keys()).map((command) => command.name);
  }
}

import { ICommand } from "./i_command";

/**
 * Security rules for handlers:
 *  - Treat the command as untrusted input. Validate it before use.
 *  - Do not store the current user in handler fields.
 *  - Throw generic errors toward the UI, never raw backend errors.
 *  - Real authorization belongs on the server (RLS or Edge Functions).
 */
export interface ICommandHandler<
  TCommand extends ICommand<TResult>,
  TResult = void,
> {
  handle(command: TCommand): Promise<TResult>;
}

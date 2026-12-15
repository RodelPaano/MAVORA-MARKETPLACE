/**
 * Security rules for command classes (not enforceable by types):
 *  - Fields should be `readonly`. A command should not change after creation.
 *  - Never put secrets (tokens, passwords, service keys) in a command.
 *  - Never put authorization data (such as `isAdmin` or `role`) in a command
 *    and trust it. The server decides who is allowed, not the payload.
 */
export interface ICommand<TResult = void> {
  readonly __resultType?: TResult;
}

/**
 * Security rules for query classes (not enforceable by types):
 *  - Fields should be `readonly`.
 *  - Never put secrets (tokens, passwords, service keys) in a query.
 *  - Never trust `userId` or `role` inside a query for access control.
 *    The server (RLS) decides what the signed-in user can read.
 */
export interface IQuery<TResult = void> {
  readonly __resultType?: TResult;
}

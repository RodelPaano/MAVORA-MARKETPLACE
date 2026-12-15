import { IQuery } from "./i_query";

/**
 * Security rules for handlers:
 *  - Treat the query as untrusted input. Validate it before use.
 *  - Do not store the current user or fetched data in handler fields.
 *  - Throw generic errors toward the UI, never raw backend errors.
 *  - Real authorization belongs on the server (RLS or Edge Functions).
 */
export interface IQueryHandler<TQuery extends IQuery<TResult>, TResult = void> {
  handle(query: TQuery): Promise<TResult>;
}

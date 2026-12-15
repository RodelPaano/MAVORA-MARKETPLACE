import { IQuery } from "./i_query";
import { IQueryHandler } from "./i_query_handler";

export type QueryConstructor<TQuery extends IQuery<any>> = new (
  ...args: any[]
) => TQuery;

export type QueryResult<TQuery extends IQuery<any>> =
  TQuery extends IQuery<infer TResult> ? TResult : never;

/** Narrow contract for features: they can only run queries. */
export interface IQueryDispatcher {
  execute<TQuery extends IQuery<any>>(
    query: TQuery,
  ): Promise<QueryResult<TQuery>>;
}

/** Full contract, used by bootstrap and tests. */
export interface IQueryBus extends IQueryDispatcher {
  register<TQuery extends IQuery<TResult>, TResult>(
    query: QueryConstructor<TQuery>,
    handler: IQueryHandler<TQuery, TResult>,
  ): void;

  has<TQuery extends IQuery<any>>(query: QueryConstructor<TQuery>): boolean;

  unregister<TQuery extends IQuery<any>>(query: QueryConstructor<TQuery>): void;

  clear(): void;

  readonly registeredQueries: string[];
}

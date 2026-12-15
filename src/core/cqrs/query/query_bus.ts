import type { ILockable } from "../i_lockable";
import { IQuery } from "./i_query";
import { IQueryHandler } from "./i_query_handler";
import type { IQueryBus, QueryConstructor, QueryResult } from "./i_query_bus";

export class QueryBus implements IQueryBus, ILockable {
  private readonly handlers = new Map<
    QueryConstructor<any>,
    IQueryHandler<any, any>
  >();

  private locked = false;

  /** Call once, after every handler is registered at bootstrap. */
  lock(): void {
    this.locked = true;
  }

  get isLocked(): boolean {
    return this.locked;
  }

  private assertNotLocked(action: string): void {
    if (this.locked) {
      throw new Error(`QueryBus is locked: cannot ${action} after bootstrap.`);
    }
  }

  register<TQuery extends IQuery<TResult>, TResult>(
    query: QueryConstructor<TQuery>,
    handler: IQueryHandler<TQuery, TResult>,
  ): void {
    this.assertNotLocked("register a handler");

    if (typeof query !== "function") {
      throw new Error("register: query must be a class (constructor).");
    }
    if (!handler || typeof handler.handle !== "function") {
      throw new Error(
        `register: handler for ${query.name} must implement handle().`,
      );
    }
    if (this.handlers.has(query)) {
      throw new Error(`Query handler already registered for: ${query.name}`);
    }

    // Capture handle() now. Later monkey-patching of handler.handle
    // will not change what the bus runs.
    const handle = handler.handle.bind(handler);
    const safeHandler: IQueryHandler<TQuery, TResult> = Object.freeze({
      handle: (q: TQuery) => handle(q),
    });

    this.handlers.set(query, safeHandler);
  }

  async execute<TQuery extends IQuery<any>>(
    query: TQuery,
  ): Promise<QueryResult<TQuery>> {
    if (query === null || typeof query !== "object") {
      throw new Error("execute: query must be an object.");
    }

    const queryType = query.constructor as QueryConstructor<TQuery>;

    const handler = this.handlers.get(queryType) as
      | IQueryHandler<TQuery, QueryResult<TQuery>>
      | undefined;

    if (!handler) {
      throw new Error(`No handler registered for query: ${queryType.name}`);
    }

    // Rejects forged objects like { constructor: GetOrdersQuery }.
    if (!(query instanceof queryType)) {
      throw new Error("execute: invalid query instance.");
    }

    return handler.handle(query);
  }

  has<TQuery extends IQuery<any>>(query: QueryConstructor<TQuery>): boolean {
    return this.handlers.has(query);
  }

  unregister<TQuery extends IQuery<any>>(
    query: QueryConstructor<TQuery>,
  ): void {
    this.assertNotLocked("unregister a handler");

    if (!this.handlers.has(query)) {
      throw new Error(`No handler registered for query: ${query.name}`);
    }

    this.handlers.delete(query);
  }

  clear(): void {
    this.assertNotLocked("clear handlers");
    this.handlers.clear();
  }

  /** For logging only. Minifiers can rename classes. */
  get registeredQueries(): string[] {
    return Array.from(this.handlers.keys()).map((query) => query.name);
  }
}

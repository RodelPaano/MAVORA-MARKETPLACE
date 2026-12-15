export interface ISessionScopedService {
  clearSessionState(): void | Promise<void>;
}

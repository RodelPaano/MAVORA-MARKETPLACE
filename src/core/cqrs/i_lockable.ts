export interface ILockable {
  lock(): void;
  readonly isLocked: boolean;
}

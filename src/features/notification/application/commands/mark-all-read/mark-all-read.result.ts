export class MarkAllReadResult {
  constructor(
    public readonly success: boolean,
    public readonly error?: string,
  ) {}
}

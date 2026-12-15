export class MarkReadResult {
  constructor(
    public readonly notificationId: string,
    public readonly success: boolean,
    public readonly error?: string,
  ) {}
}

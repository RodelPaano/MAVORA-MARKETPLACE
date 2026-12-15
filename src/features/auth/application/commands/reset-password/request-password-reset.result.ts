export class RequestPasswordResetResult {
  constructor(
    public readonly success: boolean,
    public readonly error?: string
  ) {}
}
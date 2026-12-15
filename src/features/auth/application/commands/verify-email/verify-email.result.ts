export class VerifyEmailResult {
  constructor(
    public readonly success: boolean,
    public readonly error?: string
  ) {}
}
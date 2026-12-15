export class ConfirmPasswordResetResult {
  constructor(
    public readonly success: boolean,
    public readonly error?: string
  ) {}
}
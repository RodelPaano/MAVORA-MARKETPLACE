export class SignOutResult {
  constructor(
    public readonly success: boolean,
    public readonly error?: string
  ) {}
}
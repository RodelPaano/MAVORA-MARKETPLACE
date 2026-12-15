export class SignUpResult {
  constructor(
    public readonly success: boolean,
    public readonly userId?: string,
    public readonly profile?: object,
    public readonly error?: string,
  ) {}
}

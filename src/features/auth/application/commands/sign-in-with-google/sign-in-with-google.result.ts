export class SignInWithGoogleResult {
  constructor(
    public readonly success: boolean,
    public readonly url?: string,
    public readonly error?: string,
  ) {}
}

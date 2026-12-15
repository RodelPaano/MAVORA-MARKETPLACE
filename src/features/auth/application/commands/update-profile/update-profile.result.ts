export class UpdateProfileResult {
  constructor(
    public readonly success: boolean,
    public readonly profile?: any,
    public readonly error?: string
  ) {}
}
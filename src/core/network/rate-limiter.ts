/**
 * In-memory UX throttle for this app instance only; it is not server-side
 * security enforcement and can be reset or bypassed by another client.
 */
export class RateLimiter {
  private readonly attempts = new Map<string, number[]>();

  constructor(
    readonly windowMs: number,
    readonly maxAttempts: number,
  ) {}

  isAllowed(key: string, now = Date.now()): boolean {
    const active = this.activeAttempts(key, now);
    return active.length < this.maxAttempts;
  }

  register(key: string, now = Date.now()): void {
    const active = this.activeAttempts(key, now);
    active.push(now);
    this.attempts.set(key, active);
  }

  tryRegister(key: string, now = Date.now()): boolean {
    if (!this.isAllowed(key, now)) return false;
    this.register(key, now);
    return true;
  }

  reset(key?: string): void {
    if (key == null) this.attempts.clear();
    else this.attempts.delete(key);
  }

  private activeAttempts(key: string, now: number): number[] {
    const active = (this.attempts.get(key) ?? []).filter(
      (timestamp) => now - timestamp < this.windowMs,
    );
    if (active.length) this.attempts.set(key, active);
    else this.attempts.delete(key);
    return active;
  }
}

export const AppRateLimits = {
  maxSignInAttempts: 5,
  maxSensitiveActions: 10,
  maxNotificationActions: 20,

  signIn: new RateLimiter(5 * 60_000, 5),
  sensitiveActions: new RateLimiter(60_000, 10),
  passwordReset: new RateLimiter(15 * 60_000, 3),
  notificationActions: new RateLimiter(5 * 60_000, 20),
  globalRpc: new RateLimiter(60_000, 120),
} as const;

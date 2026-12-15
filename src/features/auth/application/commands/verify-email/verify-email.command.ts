import { ICommand } from '@/core/cqrs/command/i_command';
import { VerifyEmailResult } from './verify-email.result';

export class VerifyEmailCommand implements ICommand<VerifyEmailResult> {
  readonly __resultType!: VerifyEmailResult;

  constructor(
    public readonly token: string,
  ) {}
}

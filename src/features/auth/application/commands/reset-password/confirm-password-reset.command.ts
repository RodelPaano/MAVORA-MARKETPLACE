import { ICommand } from '@/core/cqrs/command/i_command';
import { ConfirmPasswordResetResult } from './confirm-password-reset.result';

export class ConfirmPasswordResetCommand implements ICommand<ConfirmPasswordResetResult> {
  readonly __resultType?: ConfirmPasswordResetResult;

  constructor(
    public readonly token: string,
    public readonly password: string
  ) {}
}
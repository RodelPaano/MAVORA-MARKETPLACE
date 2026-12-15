import { ICommand } from '@/core/cqrs/command/i_command';
import { RequestPasswordResetResult } from './request-password-reset.result';

export class RequestPasswordResetCommand implements ICommand<RequestPasswordResetResult> {
  readonly __resultType?: RequestPasswordResetResult;

  constructor(
    public readonly email: string
  ) {}
}
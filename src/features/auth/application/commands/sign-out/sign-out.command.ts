import { ICommand } from '@/core/cqrs/command/i_command';
import { SignOutResult } from './sign-out.result';

export class SignOutCommand implements ICommand<SignOutResult> {
  readonly __resultType!: SignOutResult;
}
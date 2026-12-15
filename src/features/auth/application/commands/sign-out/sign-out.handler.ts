import { ICommandHandler } from '@/core/cqrs/command/i_command_handler';
import { SignOutCommand } from './sign-out.command';
import { SignOutResult } from './sign-out.result';
import { SignOutUseCase } from '@/features/auth/domain/usecases/command/sign_out_command_usecase';
import { mapError } from '@/core/errors/app-error';

export class SignOutHandler implements ICommandHandler<SignOutCommand, SignOutResult> {
  constructor(private readonly signOutUseCase: SignOutUseCase) {}

  async handle(_command: SignOutCommand): Promise<SignOutResult> {
    try {
      await this.signOutUseCase.execute();
      return new SignOutResult(true);
    } catch (err: unknown) {
      return new SignOutResult(false, mapError(err).message);
    }
  }
}

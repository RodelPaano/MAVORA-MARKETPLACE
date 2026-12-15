import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { mapError } from "@/core/errors/app-error";
import { SignInUseCase } from "@/features/auth/domain/usecases/command/sign_in_command_usecase";
import { SignInCommand } from "./sign-in.command";
import { SignInResult } from "./sign-in.result";

export class SignInHandler implements ICommandHandler<
  SignInCommand,
  SignInResult
> {
  constructor(private readonly signInUseCase: SignInUseCase) {}

  async handle(command: SignInCommand): Promise<SignInResult> {
    try {
      const session = await this.signInUseCase.execute(command.command);
      return new SignInResult(true, session.id, session);
    } catch (err: unknown) {
      return new SignInResult(false, undefined, undefined, mapError(err).message);
    }
  }
}

import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { AnUnexpectedError, AppError } from "@/core/errors/app-error";
import { SignUpUseCase } from "@/features/auth/domain/usecases/command/sign_up_command_usecase";
import { SignUpCommand } from "./sign-up.command";
import { SignUpResult } from "./sign-up.result";

export class SignUpHandler implements ICommandHandler<
  SignUpCommand,
  SignUpResult
> {
  constructor(private readonly signUpUseCase: SignUpUseCase) {}

  async handle(command: SignUpCommand): Promise<SignUpResult> {
    try {
      const profile = await this.signUpUseCase.execute({
        email: command.email,
        password: command.password,
        fullName: command.fullName,
        phoneNumber: command.phone,
      });
      return new SignUpResult(true, profile.id, profile);
    } catch (err: unknown) {
      const appError = err instanceof AppError ? err : AnUnexpectedError();
      return new SignUpResult(false, undefined, undefined, appError.message);
    }
  }
}

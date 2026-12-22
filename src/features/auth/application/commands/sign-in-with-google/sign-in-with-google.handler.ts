import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { AnUnexpectedError, AppError } from "@/core/errors/app-error";
import { SignInWithGoogleUseCase } from "@/features/auth/domain/usecases/command/sign_in_with_google_usecase";
import { SignInWithGoogleCommand } from "./sign-in-with-google.command";
import { SignInWithGoogleResult } from "./sign-in-with-google.result";

export class SignInWithGoogleHandler implements ICommandHandler<
  SignInWithGoogleCommand,
  SignInWithGoogleResult
> {
  constructor(private readonly useCase: SignInWithGoogleUseCase) {}

  async handle(command: SignInWithGoogleCommand): Promise<SignInWithGoogleResult> {
    try {
      const url = await this.useCase.getAuthorizationUrl(command.redirectUrl);
      return new SignInWithGoogleResult(true, url);
    } catch (err: unknown) {
      const appError = err instanceof AppError ? err : AnUnexpectedError();
      return new SignInWithGoogleResult(false, undefined, appError.message);
    }
  }
}

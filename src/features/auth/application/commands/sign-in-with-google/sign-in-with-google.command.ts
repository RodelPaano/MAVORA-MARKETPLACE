import { ICommand } from "@/core/cqrs/command/i_command";
import { SignInWithGoogleResult } from "./sign-in-with-google.result";

export class SignInWithGoogleCommand implements ICommand<SignInWithGoogleResult> {
  readonly __resultType!: SignInWithGoogleResult;

  constructor(public readonly redirectUrl: string) {}
}

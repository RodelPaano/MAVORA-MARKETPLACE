import { ICommand } from "@/core/cqrs/command/i_command";
import { SignInInput } from "@/features/auth/domain/inputs/auth_inputs";
import { SignInResult } from "./sign-in.result";

export class SignInCommand implements ICommand<SignInResult> {
  readonly __resultType!: SignInResult;

  constructor(public readonly command: SignInInput) {}
}

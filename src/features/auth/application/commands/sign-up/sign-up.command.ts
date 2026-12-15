import { ICommand } from "@/core/cqrs/command/i_command";
import { SignUpResult } from "./sign-up.result";

export class SignUpCommand implements ICommand<SignUpResult> {
  readonly __resultType!: SignUpResult;

  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly fullName: string,
    public readonly phone?: string,
  ) {}
}

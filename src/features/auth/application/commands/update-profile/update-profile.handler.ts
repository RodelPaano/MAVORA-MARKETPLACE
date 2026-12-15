import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { mapError } from "@/core/errors/app-error";
import { UpdateProfileUseCase } from "@/features/auth/domain/usecases/command/update_profile_usecase";
import { UpdateProfileCommand } from "./update-profile.command";
import { UpdateProfileResult } from "./update-profile.result";

export class UpdateProfileHandler
  implements ICommandHandler<UpdateProfileCommand, UpdateProfileResult>
{
  constructor(private readonly updateProfileUseCase: UpdateProfileUseCase) {}

  async handle(command: UpdateProfileCommand): Promise<UpdateProfileResult> {
    try {
      await this.updateProfileUseCase.execute({
        fullName: command.fullName,
        phoneNumber: command.phoneNumber,
      });
      return new UpdateProfileResult(true);
    } catch (err: unknown) {
      return new UpdateProfileResult(false, undefined, mapError(err).message);
    }
  }
}

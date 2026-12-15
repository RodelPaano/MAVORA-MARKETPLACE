import { InputValidator } from "@/core/validation/input.validation";
import type { DeleteAccountInput } from "@/features/auth/domain/inputs/auth_inputs";
import type { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";

export class DeleteAccountUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(input: DeleteAccountInput): Promise<void> {
    const currentPassword = InputValidator.password(input.currentPassword, 1);
    await this.authRepository.deleteUserAccount({ currentPassword });
  }
}

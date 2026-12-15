import { ICommand } from '@/core/cqrs/command/i_command';
import { UpdateProfileResult } from './update-profile.result';

export class UpdateProfileCommand implements ICommand<UpdateProfileResult> {
  readonly __resultType!: UpdateProfileResult;

  constructor(
    public readonly fullName?: string,
    public readonly phoneNumber?: string
  ) {}
}
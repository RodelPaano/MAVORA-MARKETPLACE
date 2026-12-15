import { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";
import { GetCurrentProfileUseCase } from "@/features/auth/domain/usecases/query/get_current_profile.usecase";
import { GetCurrentProfileQuery } from "./get-current-profile.query";

export class GetCurrentProfileHandler
  implements IQueryHandler<GetCurrentProfileQuery, ProfileEntity | null>
{
  constructor(private readonly getCurrentProfileUseCase: GetCurrentProfileUseCase) {}

  async handle(_query: GetCurrentProfileQuery): Promise<ProfileEntity | null> {
    return this.getCurrentProfileUseCase.execute();
  }
}

import { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";
import { GetProfileByIdUseCase } from "@/features/auth/domain/usecases/query/get-profile-by-email.use-case";
import { GetProfileByIdQuery } from "./get-profile-by-id.query";

export class GetProfileByIdHandler
  implements IQueryHandler<GetProfileByIdQuery, ProfileEntity | null>
{
  constructor(private readonly getProfileByIdUseCase: GetProfileByIdUseCase) {}

  async handle(query: GetProfileByIdQuery): Promise<ProfileEntity | null> {
    return this.getProfileByIdUseCase.execute(query.id);
  }
}

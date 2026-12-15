import { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";
import { GetProfileByEmailUseCase } from "@/features/auth/domain/usecases/query/get-profile-by-email.use-case";
import { GetProfileByEmailQuery } from "./get-profile-by-email.query";

export class GetProfileByEmailHandler
  implements IQueryHandler<GetProfileByEmailQuery, ProfileEntity | null>
{
  constructor(private readonly getProfileByEmailUseCase: GetProfileByEmailUseCase) {}

  async handle(query: GetProfileByEmailQuery): Promise<ProfileEntity | null> {
    return this.getProfileByEmailUseCase.execute(query.email);
  }
}

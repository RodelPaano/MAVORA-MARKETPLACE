import { IQuery } from "@/core/cqrs/query/i_query";
import { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";

export class GetCurrentProfileQuery implements IQuery<ProfileEntity | null> {
  readonly __resultType!: ProfileEntity | null;
}

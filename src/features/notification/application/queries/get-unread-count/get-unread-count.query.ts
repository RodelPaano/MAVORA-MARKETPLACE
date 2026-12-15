import { IQuery } from "@/core/cqrs/query/i_query";
import type { GetUnreadCountInputs } from "@/features/notification/domain/inputs/notifications.inputs";

export class GetUnreadCountQuery implements IQuery<number> {
  readonly __resultType!: number;

  constructor(public readonly query: GetUnreadCountInputs = {}) {}
}

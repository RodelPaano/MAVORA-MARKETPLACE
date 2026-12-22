import type {
  ConversationHeader,
  ConversationMessage,
  ConversationSummary,
} from "../models/messaging.model";
import type {
  ConversationHeaderEntity,
  ConversationMessageEntity,
  ConversationSummaryEntity,
} from "../../domain/entities/conversation.entity";

export {
  mapConversationDtoToEntity,
  mapMessageDtoToEntity,
} from "./conversation-mapper";

export function mapConversationSummaryModelToEntity(
  model: ConversationSummary,
): ConversationSummaryEntity {
  return { ...model };
}

export function mapConversationSummaryEntityToModel(
  entity: ConversationSummaryEntity,
): ConversationSummary {
  return { ...entity };
}

export function mapConversationMessageModelToEntity(
  model: ConversationMessage,
): ConversationMessageEntity {
  return { ...model };
}

export function mapConversationMessageEntityToModel(
  entity: ConversationMessageEntity,
): ConversationMessage {
  return { ...entity };
}

export function mapConversationHeaderModelToEntity(
  model: ConversationHeader,
): ConversationHeaderEntity {
  return { ...model };
}

export function mapConversationHeaderEntityToModel(
  entity: ConversationHeaderEntity,
): ConversationHeader {
  return { ...entity };
}

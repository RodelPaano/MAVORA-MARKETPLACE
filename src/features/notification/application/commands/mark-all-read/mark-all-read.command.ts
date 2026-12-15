import { ICommand } from "@/core/cqrs/command/i_command";
import type { MarkAllReadInputs } from "@/features/notification/domain/inputs/notifications.inputs";
import { MarkAllReadResult } from "./mark-all-read.result";

export class MarkAllReadCommand implements ICommand<MarkAllReadResult> {
  readonly __resultType?: MarkAllReadResult;

  constructor(public readonly command: MarkAllReadInputs = {}) {}
}

import type { ICommand } from "@/core/cqrs/command/i_command";

import type { MarkReadResult } from "./mark-read.result";

// Intent: "mark this notification as read". It carries no user id:
// the signed-in user comes from the session in the data layer.
export class MarkReadCommand implements ICommand<MarkReadResult> {
  // Lets TypeScript infer the result type when the bus executes this command.
  readonly __resultType?: MarkReadResult;

  constructor(readonly notificationId: string) {}
}

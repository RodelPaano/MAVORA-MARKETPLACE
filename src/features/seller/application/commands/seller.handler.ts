import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  CreateSellerBranchUseCase,
  CreateSellerProductUseCase,
  DeleteSellerProductImageRecordUseCase,
  DeleteSellerProductVideoRecordUseCase,
  InsertSellerProductImageUseCase,
  SaveSellerOptionGroupsUseCase,
  SaveSellerProductDetailsUseCase,
  SaveSellerProductVariantsUseCase,
  SaveSellerProductVideoUseCase,
  SetSellerProductPrimaryImageUseCase,
  UpdateBranchLocationUseCase,
  UpdateSellerBranchStatusUseCase,
  UpdateSellerProductUseCase,
  UpdateStoreCustomizationUseCase,
} from "@/features/seller/domain/usecases/seller-management-usecases";
import type {
  CreateSellerExpenseUseCase,
  DeleteSellerExpenseUseCase,
} from "@/features/seller/domain/usecases/seller-insights-usecases";
import type {
  ApproveSellerOrderUseCase,
  UpdateSellerOrderStatusUseCase,
  VerifySellerPaymentUseCase,
} from "@/features/seller/domain/usecases/seller-order-usecases";
import type {
  AddBusinessMemberUseCase,
  RemoveBusinessMemberUseCase,
  SubmitSellerApplicationUseCase,
} from "@/features/seller/domain/usecases/seller-identity-usecases";
import type {
  AcceptStaffInviteUseCase,
  CreateStaffInviteUseCase,
  RevokeStaffInviteUseCase,
} from "@/features/seller/domain/usecases/staff-invite-usecases";
import type {
  AcceptStaffInviteCommand,
  AddBusinessMemberCommand,
  ApproveSellerOrderCommand,
  CreateStaffInviteCommand,
  RevokeStaffInviteCommand,
  CreateSellerBranchCommand,
  CreateSellerExpenseCommand,
  CreateSellerProductCommand,
  DeleteSellerExpenseCommand,
  DeleteSellerProductImageCommand,
  DeleteSellerProductVideoCommand,
  InsertSellerProductImageCommand,
  RemoveBusinessMemberCommand,
  SaveSellerOptionGroupsCommand,
  SaveSellerProductDetailsCommand,
  SaveSellerProductVideoCommand,
  SaveSellerVariantsCommand,
  SetSellerProductPrimaryImageCommand,
  SubmitSellerApplicationCommand,
  UpdateBranchLocationCommand,
  UpdateSellerBranchStatusCommand,
  UpdateSellerOrderStatusCommand,
  UpdateSellerProductCommand,
  UpdateStoreCustomizationCommand,
  VerifySellerPaymentCommand,
} from "./seller.command";

export class UpdateStoreCustomizationHandler
  implements ICommandHandler<UpdateStoreCustomizationCommand, void>
{
  constructor(private readonly uc: UpdateStoreCustomizationUseCase) {}
  handle(c: UpdateStoreCustomizationCommand) { return this.uc.execute(c.input); }
}
export class UpdateBranchLocationHandler
  implements ICommandHandler<UpdateBranchLocationCommand, void>
{
  constructor(private readonly uc: UpdateBranchLocationUseCase) {}
  handle(c: UpdateBranchLocationCommand) {
    return this.uc.execute(c.branchId, c.latitude, c.longitude);
  }
}
export class CreateSellerBranchHandler
  implements ICommandHandler<CreateSellerBranchCommand, string>
{
  constructor(private readonly uc: CreateSellerBranchUseCase) {}
  handle(c: CreateSellerBranchCommand) { return this.uc.execute(c.input); }
}
export class UpdateSellerBranchStatusHandler
  implements ICommandHandler<UpdateSellerBranchStatusCommand, void>
{
  constructor(private readonly uc: UpdateSellerBranchStatusUseCase) {}
  handle(c: UpdateSellerBranchStatusCommand) {
    return this.uc.execute(c.branchId, c.businessId, c.status);
  }
}
export class SaveSellerVariantsHandler
  implements ICommandHandler<SaveSellerVariantsCommand, void>
{
  constructor(private readonly uc: SaveSellerProductVariantsUseCase) {}
  handle(c: SaveSellerVariantsCommand) {
    return this.uc.execute(c.productId, c.branchId, c.variants);
  }
}
export class SaveSellerOptionGroupsHandler
  implements ICommandHandler<SaveSellerOptionGroupsCommand, void>
{
  constructor(private readonly uc: SaveSellerOptionGroupsUseCase) {}
  handle(c: SaveSellerOptionGroupsCommand) {
    return this.uc.execute(c.productId, c.groups);
  }
}
export class SaveSellerProductDetailsHandler
  implements ICommandHandler<SaveSellerProductDetailsCommand, void>
{
  constructor(private readonly uc: SaveSellerProductDetailsUseCase) {}
  handle(c: SaveSellerProductDetailsCommand) {
    return this.uc.execute(c.productId, c.details);
  }
}
export class CreateSellerProductHandler
  implements ICommandHandler<CreateSellerProductCommand, string>
{
  constructor(private readonly uc: CreateSellerProductUseCase) {}
  handle(c: CreateSellerProductCommand) { return this.uc.execute(c.input); }
}
export class UpdateSellerProductHandler
  implements ICommandHandler<UpdateSellerProductCommand, void>
{
  constructor(private readonly uc: UpdateSellerProductUseCase) {}
  handle(c: UpdateSellerProductCommand) {
    return this.uc.execute(c.productId, c.input);
  }
}
export class InsertSellerProductImageHandler
  implements ICommandHandler<InsertSellerProductImageCommand, void>
{
  constructor(private readonly uc: InsertSellerProductImageUseCase) {}
  handle(c: InsertSellerProductImageCommand) { return this.uc.execute(c.input); }
}
export class SetSellerProductPrimaryImageHandler
  implements ICommandHandler<SetSellerProductPrimaryImageCommand, void>
{
  constructor(private readonly uc: SetSellerProductPrimaryImageUseCase) {}
  handle(c: SetSellerProductPrimaryImageCommand) {
    return this.uc.execute(c.productId, c.imageId);
  }
}
export class DeleteSellerProductImageHandler
  implements ICommandHandler<DeleteSellerProductImageCommand, string>
{
  constructor(private readonly uc: DeleteSellerProductImageRecordUseCase) {}
  handle(c: DeleteSellerProductImageCommand) {
    return this.uc.execute(c.productId, c.imageId);
  }
}
export class SaveSellerProductVideoHandler
  implements ICommandHandler<SaveSellerProductVideoCommand, void>
{
  constructor(private readonly uc: SaveSellerProductVideoUseCase) {}
  handle(c: SaveSellerProductVideoCommand) { return this.uc.execute(c.input); }
}
export class DeleteSellerProductVideoHandler
  implements ICommandHandler<DeleteSellerProductVideoCommand, string | null>
{
  constructor(private readonly uc: DeleteSellerProductVideoRecordUseCase) {}
  handle(c: DeleteSellerProductVideoCommand) { return this.uc.execute(c.productId); }
}
export class CreateSellerExpenseHandler
  implements ICommandHandler<CreateSellerExpenseCommand, void>
{
  constructor(private readonly uc: CreateSellerExpenseUseCase) {}
  handle(c: CreateSellerExpenseCommand) { return this.uc.execute(c.input); }
}
export class DeleteSellerExpenseHandler
  implements ICommandHandler<DeleteSellerExpenseCommand, void>
{
  constructor(private readonly uc: DeleteSellerExpenseUseCase) {}
  handle(c: DeleteSellerExpenseCommand) { return this.uc.execute(c.expenseId); }
}
export class ApproveSellerOrderHandler
  implements ICommandHandler<ApproveSellerOrderCommand, void>
{
  constructor(private readonly uc: ApproveSellerOrderUseCase) {}
  handle(c: ApproveSellerOrderCommand) { return this.uc.execute(c.orderId); }
}
export class UpdateSellerOrderStatusHandler
  implements ICommandHandler<UpdateSellerOrderStatusCommand, void>
{
  constructor(private readonly uc: UpdateSellerOrderStatusUseCase) {}
  handle(c: UpdateSellerOrderStatusCommand) {
    return this.uc.execute(c.orderId, c.newStatus, c.notes);
  }
}
export class VerifySellerPaymentHandler
  implements ICommandHandler<VerifySellerPaymentCommand, void>
{
  constructor(private readonly uc: VerifySellerPaymentUseCase) {}
  handle(c: VerifySellerPaymentCommand) { return this.uc.execute(c.paymentId, c.action); }
}
export class AddBusinessMemberHandler
  implements ICommandHandler<AddBusinessMemberCommand, void>
{
  constructor(private readonly uc: AddBusinessMemberUseCase) {}
  handle(c: AddBusinessMemberCommand) { return this.uc.execute(c.input); }
}
export class RemoveBusinessMemberHandler
  implements ICommandHandler<RemoveBusinessMemberCommand, void>
{
  constructor(private readonly uc: RemoveBusinessMemberUseCase) {}
  handle(c: RemoveBusinessMemberCommand) { return this.uc.execute(c.input); }
}
export class CreateStaffInviteHandler
  implements ICommandHandler<CreateStaffInviteCommand, import("@/features/seller/domain/entities/staff-invite.entity").CreatedStaffInviteEntity>
{
  constructor(private readonly uc: CreateStaffInviteUseCase) {}
  handle(c: CreateStaffInviteCommand) { return this.uc.execute(c.input); }
}
export class RevokeStaffInviteHandler
  implements ICommandHandler<RevokeStaffInviteCommand, void>
{
  constructor(private readonly uc: RevokeStaffInviteUseCase) {}
  handle(c: RevokeStaffInviteCommand) { return this.uc.execute(c.input); }
}
export class AcceptStaffInviteHandler
  implements ICommandHandler<AcceptStaffInviteCommand, string>
{
  constructor(private readonly uc: AcceptStaffInviteUseCase) {}
  handle(c: AcceptStaffInviteCommand) { return this.uc.execute(c.code); }
}
export class SubmitSellerApplicationHandler
  implements ICommandHandler<SubmitSellerApplicationCommand, void>
{
  constructor(private readonly uc: SubmitSellerApplicationUseCase) {}
  handle(c: SubmitSellerApplicationCommand) {
    return this.uc.execute(c.input.profileId, c.input.application);
  }
}

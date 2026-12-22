import type { ICommand } from "@/core/cqrs/command/i_command";
import type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerProductImageInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";
import type { CreateSellerExpenseInput } from "@/features/seller/domain/inputs/seller-insights.inputs";
import type {
  AddBusinessMemberInput,
  RemoveBusinessMemberInput,
} from "@/features/seller/domain/inputs/business-member.inputs";
import type {
  CreateStaffInviteInput,
  RevokeStaffInviteInput,
} from "@/features/seller/domain/inputs/staff-invite.inputs";
import type { CreatedStaffInviteEntity } from "@/features/seller/domain/entities/staff-invite.entity";
import type { SubmitSellerApplicationInput } from "@/features/seller/domain/inputs/seller-application.inputs";

export class UpdateStoreCustomizationCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: StoreCustomizationInput) {}
}
export class UpdateBranchLocationCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly branchId: string,
    readonly latitude: number,
    readonly longitude: number,
  ) {}
}
export class CreateSellerBranchCommand implements ICommand<string> {
  readonly __resultType?: string;
  constructor(readonly input: SellerBranchInput) {}
}
export class UpdateSellerBranchStatusCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly branchId: string,
    readonly businessId: string,
    readonly status: "active" | "inactive",
  ) {}
}
export class SaveSellerVariantsCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly productId: string,
    readonly branchId: string,
    readonly variants: SellerVariantInput[],
  ) {}
}
export class SaveSellerOptionGroupsCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly productId: string,
    readonly groups: SellerOptionGroupInput[],
  ) {}
}
export class SaveSellerProductDetailsCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly productId: string,
    readonly details: Record<string, string>,
  ) {}
}
export class CreateSellerProductCommand implements ICommand<string> {
  readonly __resultType?: string;
  constructor(readonly input: SellerProductInput) {}
}
export class UpdateSellerProductCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly productId: string,
    readonly input: SellerProductInput,
  ) {}
}
export class InsertSellerProductImageCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: SellerProductImageInput) {}
}
export class SetSellerProductPrimaryImageCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly productId: string,
    readonly imageId: string,
  ) {}
}
export class DeleteSellerProductImageCommand implements ICommand<string> {
  readonly __resultType?: string;
  constructor(
    readonly productId: string,
    readonly imageId: string,
  ) {}
}
export class SaveSellerProductVideoCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: {
    productId: string;
    storagePath: string;
    mimeType: string;
    durationSeconds: number;
    sizeBytes: number;
    width: number | null;
    height: number | null;
  }) {}
}
export class DeleteSellerProductVideoCommand implements ICommand<string | null> {
  readonly __resultType?: string | null;
  constructor(readonly productId: string) {}
}
export class CreateSellerExpenseCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: CreateSellerExpenseInput) {}
}
export class DeleteSellerExpenseCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly expenseId: string) {}
}
export class ApproveSellerOrderCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly orderId: string) {}
}
export class UpdateSellerOrderStatusCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly orderId: string,
    readonly newStatus: string,
    readonly notes?: string | null,
  ) {}
}
export class VerifySellerPaymentCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly paymentId: string,
    readonly action: "approve" | "reject",
  ) {}
}
export class AddBusinessMemberCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: AddBusinessMemberInput) {}
}
export class RemoveBusinessMemberCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: RemoveBusinessMemberInput) {}
}
export class CreateStaffInviteCommand
  implements ICommand<CreatedStaffInviteEntity>
{
  readonly __resultType?: CreatedStaffInviteEntity;
  constructor(readonly input: CreateStaffInviteInput) {}
}
export class RevokeStaffInviteCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: RevokeStaffInviteInput) {}
}
export class AcceptStaffInviteCommand implements ICommand<string> {
  readonly __resultType?: string;
  constructor(readonly code: string) {}
}
export class SubmitSellerApplicationCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: SubmitSellerApplicationInput) {}
}

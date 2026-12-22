import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  AdminApplicationEntity,
  AdminBusinessEntity,
  AdminCategoryEntity,
  AdminOrderEntity,
  AdminSubscriptionPaymentEntity,
  AdminUserEntity,
  PlatformSummaryEntity,
} from "../entities/admin.entity";
import type {
  PlatformSummaryRangeInput,
  ReviewBusinessInput,
  ReviewSellerApplicationInput,
  ReviewSubscriptionPaymentInput,
} from "../inputs/admin.inputs";
import type { IAdminRepository } from "../repositories/i-admin.repository";

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

function cleanNotes(notes: string | null): string | null {
  const value = notes?.trim();
  if (!value) return null;
  if (value.length > 1000) {
    throw ValidationError("Keep review notes under 1000 characters.");
  }
  return value;
}

export class FetchPlatformSummaryUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(input: PlatformSummaryRangeInput): Promise<PlatformSummaryEntity | null> {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(input.fromDate) || !datePattern.test(input.toDate)) {
      throw ValidationError("Choose a valid date range.");
    }
    if (input.fromDate > input.toDate) {
      throw ValidationError("The start date must be before the end date.");
    }
    return this.repository.fetchPlatformSummary(input);
  }
}

export class FetchAdminBusinessesUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(): Promise<AdminBusinessEntity[]> {
    return this.repository.fetchBusinesses();
  }
}

export class ReviewBusinessUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(input: ReviewBusinessInput): Promise<void> {
    assertId(input.businessId, "business");
    await this.repository.reviewBusiness({
      ...input,
      notes: cleanNotes(input.notes),
    });
  }
}

export class FetchAdminOrdersUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(): Promise<AdminOrderEntity[]> {
    return this.repository.fetchOrders();
  }
}

export class FetchAdminApplicationsUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(): Promise<AdminApplicationEntity[]> {
    return this.repository.fetchApplications();
  }
}

export class ReviewApplicationUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(input: ReviewSellerApplicationInput): Promise<void> {
    assertId(input.applicationId, "application");
    await this.repository.reviewApplication({
      ...input,
      notes: cleanNotes(input.notes),
    });
  }
}

export class FetchAdminUsersUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(): Promise<AdminUserEntity[]> {
    return this.repository.fetchUsers();
  }
}

export class SetUserSuspendedUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(userId: string, suspended: boolean): Promise<void> {
    assertId(userId, "user");
    await this.repository.setUserSuspended(userId, suspended);
  }
}

export class DeleteAdminUserUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(userId: string): Promise<void> {
    assertId(userId, "user");
    await this.repository.deleteUser(userId);
  }
}

export class FetchAdminCategoriesUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(): Promise<AdminCategoryEntity[]> {
    return this.repository.fetchCategories();
  }
}

export class CreateAdminCategoryUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(name: string): Promise<void> {
    const trimmed = name.trim();
    if (trimmed.length < 2) throw ValidationError("Enter a category name.");
    if (trimmed.length > 80) {
      throw ValidationError("Keep the category name under 80 characters.");
    }
    await this.repository.createCategory(trimmed);
  }
}

export class SetAdminCategoryActiveUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(categoryId: string, isActive: boolean): Promise<void> {
    assertId(categoryId, "category");
    await this.repository.setCategoryActive(categoryId, isActive);
  }
}

export class FetchAdminSubscriptionPaymentsUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(): Promise<AdminSubscriptionPaymentEntity[]> {
    return this.repository.fetchSubscriptionPayments();
  }
}

export class FetchAdminReceiptUrlUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  execute(storagePath: string): Promise<string> {
    if (!storagePath.trim()) throw ValidationError("Receipt path is missing.");
    return this.repository.getSubscriptionReceiptUrl(storagePath);
  }
}

export class ReviewSubscriptionPaymentUseCase {
  constructor(private readonly repository: IAdminRepository) {}
  async execute(input: ReviewSubscriptionPaymentInput): Promise<void> {
    assertId(input.paymentId, "payment");
    await this.repository.reviewSubscriptionPayment({
      ...input,
      notes: cleanNotes(input.notes),
    });
  }
}

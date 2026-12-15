import type { BusinessMember } from "@/features/seller/data/models/business-member.model";

/** Business member storage contract. */
export interface IBusinessMemberDataSource {
  fetchMembers(businessId: string): Promise<BusinessMember[]>;
  addByEmail(
    businessId: string,
    email: string,
    role: "owner" | "staff",
  ): Promise<void>;
  removeMember(businessId: string, profileId: string): Promise<void>;
}

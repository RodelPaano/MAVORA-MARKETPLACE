import { StaffDataSource } from "@/features/staff/data/datasources/staff-data-source";
import { StaffInvitationDataSource } from "@/features/staff/data/datasources/staff-invitation-data-source";
import { StaffInvitationRepositoryImpl } from "@/features/staff/data/repositories/staff-invitation.repository.impl";
import { StaffRepositoryImpl } from "@/features/staff/data/repositories/staff.repository.impl";
import { GetMyStaffAccessUseCase } from "@/features/staff/domain/usecases/staff-access-usecases";
import {
  AcceptStaffInvitationUseCase,
  CreateStaffInvitationUseCase,
  DeclineStaffInvitationUseCase,
  FetchStaffInvitationPreviewUseCase,
  FetchStaffInvitationsUseCase,
  FetchStaffRolesUseCase,
  ResendStaffInvitationUseCase,
  RevokeStaffInvitationUseCase,
} from "@/features/staff/domain/usecases/staff-invitation-usecases";

const staffDataSource = new StaffDataSource();
const staffRepository = new StaffRepositoryImpl(staffDataSource);

const invitationDataSource = new StaffInvitationDataSource();
const invitationRepository = new StaffInvitationRepositoryImpl(
  invitationDataSource,
);

export const staffUseCases = {
  getMyStaffAccess: new GetMyStaffAccessUseCase(staffRepository),
  createInvitation: new CreateStaffInvitationUseCase(invitationRepository),
  resendInvitation: new ResendStaffInvitationUseCase(invitationRepository),
  revokeInvitation: new RevokeStaffInvitationUseCase(invitationRepository),
  acceptInvitation: new AcceptStaffInvitationUseCase(invitationRepository),
  declineInvitation: new DeclineStaffInvitationUseCase(invitationRepository),
  fetchInvitations: new FetchStaffInvitationsUseCase(invitationRepository),
  fetchInvitationPreview: new FetchStaffInvitationPreviewUseCase(
    invitationRepository,
  ),
  fetchRoles: new FetchStaffRolesUseCase(invitationRepository),
};

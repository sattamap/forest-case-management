import type { UserRole } from "./auth.types";
import type { PORDraftData } from "./por.types";

// --------------------------------------------------
// Case workflow statuses
// --------------------------------------------------

export const CASE_STATUSES = {
  DRAFT: "draft",
  SUBMITTED: "submitted",
  UNDER_REVIEW: "under_review",
  RETURNED: "returned",
  APPROVED: "approved",
  CLOSED: "closed",
} as const;

export type CaseStatus = (typeof CASE_STATUSES)[keyof typeof CASE_STATUSES];

// --------------------------------------------------
// Review levels
// --------------------------------------------------

export const REVIEW_LEVELS = {
  MODERATOR: "moderator",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;

export type ReviewLevel = (typeof REVIEW_LEVELS)[keyof typeof REVIEW_LEVELS];

// --------------------------------------------------
// Administrative review statuses
// --------------------------------------------------

export const ADMINISTRATIVE_REVIEW_STATUSES = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  RETURNED: "returned",
  COMPLETED: "completed",
} as const;

export type AdministrativeReviewStatus =
  (typeof ADMINISTRATIVE_REVIEW_STATUSES)[keyof typeof ADMINISTRATIVE_REVIEW_STATUSES];

// --------------------------------------------------
// Official approval statuses
// --------------------------------------------------

export const OFFICIAL_APPROVAL_STATUSES = {
  NOT_FORWARDED: "not_forwarded",
  FORWARDED: "forwarded",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export type OfficialApprovalStatus =
  (typeof OFFICIAL_APPROVAL_STATUSES)[keyof typeof OFFICIAL_APPROVAL_STATUSES];

// --------------------------------------------------
// User references populated by MongoDB
// --------------------------------------------------

export interface CaseUserReference {
  _id: string;
  name: string;
  email?: string;
  role: UserRole;
}

export type CaseUserAssignment = CaseUserReference | string | null;

// --------------------------------------------------
// Historical signature snapshots
// --------------------------------------------------

export interface CaseSignatureSnapshot {
  userId: string;
  name: string;
  imageUrl: string;
  designation: string;
  signedAt: string;
}

export interface CaseForwardingSignatures {
  toForestConservator: CaseSignatureSnapshot | null;
  toMagistrate: CaseSignatureSnapshot | null;
}

// --------------------------------------------------
// Forwarding signature statuses
// --------------------------------------------------

export const FORWARDING_SIGNATURE_STATUSES = {
  NOT_SIGNED: "not_signed",
  DIGITALLY_SIGNED: "digitally_signed",
  PENDING_PHYSICAL_SIGNATURE: "pending_physical_signature",
  PHYSICALLY_SIGNED: "physically_signed",
} as const;

export type ForwardingSignatureStatus =
  (typeof FORWARDING_SIGNATURE_STATUSES)[keyof typeof FORWARDING_SIGNATURE_STATUSES];

export interface CaseForwardingSignatureStatus {
  status: ForwardingSignatureStatus;
  physicalSignatureConfirmedAt: string | null;
  physicalSignatureConfirmedBy: string | null;
}

export interface CaseForwardingSignatureStatuses {
  toForestConservator: CaseForwardingSignatureStatus;
  toMagistrate: CaseForwardingSignatureStatus;
}

// --------------------------------------------------
// Case review history
// --------------------------------------------------

export interface CaseReviewHistory {
  reviewedBy: CaseUserAssignment;
  action: "review_started" | "returned";
  comments: string;
  reviewedAt: string;
}

// --------------------------------------------------
// Unified case activity history
// --------------------------------------------------

export type CaseHistoryAction =
  | "created"
  | "updated"
  | "submitted"
  | "review_started"
  | "returned"
  | "resubmitted"
  | "forwarded"
  | "administrative_review_completed"
  | "officially_forwarded"
  | "reopened";

export interface CaseHistory {
  performedBy: CaseUserAssignment;
  action: CaseHistoryAction;
  comments: string;
  performedAt: string;
}

// --------------------------------------------------
// Case reopening history
// --------------------------------------------------

export interface CaseReopenHistory {
  reopenedBy: CaseUserAssignment;
  reason: string;
  reopenedAt: string;
}

// --------------------------------------------------
// Main case interface
// --------------------------------------------------

export interface Case {
  _id: string;

  createdBy: CaseUserAssignment;
  assignedTo: CaseUserAssignment;

  formData: PORDraftData;
  formVersion: number;

  status: CaseStatus;
  submittedAt: string | null;

  reviewLevel: ReviewLevel | null;

  administrativeReviewStatus: AdministrativeReviewStatus;

  officialApprovalStatus: OfficialApprovalStatus;

  reviewHistory: CaseReviewHistory[];

  history: CaseHistory[];

  reopenHistory: CaseReopenHistory[];
  // Historical Moderator and Admin signatures.
  forwardingSignatures: CaseForwardingSignatures;

  // Status of Moderator and Admin forwarding signatures.
  forwardingSignatureStatuses: CaseForwardingSignatureStatuses;

  createdAt: string;
  updatedAt: string;
}

// --------------------------------------------------
// API response types
// --------------------------------------------------

export interface CaseResponse {
  success: boolean;
  message?: string;
  data: Case;
}

export interface CaseListResponse {
  success: boolean;
  count: number;
  data: Case[];
}

export interface CaseHistoryResponse {
  success: boolean;
  message?: string;
  data: CaseHistory[];
}

// --------------------------------------------------
// Create and update inputs
// --------------------------------------------------

export type CreateCaseInput = PORDraftData;

export type UpdateCaseDraftInput = PORDraftData;

// --------------------------------------------------
// Workflow action inputs
// --------------------------------------------------

export interface CaseCommentInput {
  comments: string;
}

export interface ForwardCaseInput extends CaseCommentInput {
  forwardingText: string;
}

export interface ReopenCaseInput {
  reason: string;
}

export interface ForwardOfficialApprovalInput {
  comments: string;
  destination: string;
}

// --------------------------------------------------
// Forwarding memo inputs
// --------------------------------------------------

export type ForwardingMemoTarget = "toForestConservator" | "toMagistrate";

export type ForwardingSigningMethod = "digital" | "physical_pending";

export interface SaveCaseForwardingMemoInput {
  target: ForwardingMemoTarget;
  memoNumber: string;
  memoDate: string;
  forwardingText: string;
  signingMethod: ForwardingSigningMethod;
}

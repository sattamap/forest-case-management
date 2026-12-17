
import api from "./api";

import type {
  Case,
  CaseResponse,
  CaseListResponse,
  CaseHistoryResponse,
  CreateCaseInput,
  UpdateCaseDraftInput,
  CaseCommentInput,
  ForwardCaseInput,
  ReopenCaseInput,
  ForwardOfficialApprovalInput,
  SaveCaseForwardingMemoInput,
} from "../types/case.types";

// --------------------------------------------------
// Create a new case draft
// POST /api/cases
// --------------------------------------------------

export const createCase = async (data: CreateCaseInput): Promise<Case> => {
  const response = await api.post<CaseResponse>("/cases", data);

  return response.data.data;
};

// --------------------------------------------------
// Get cases accessible to the logged-in user
// GET /api/cases/my-cases
// --------------------------------------------------

export const getMyCases = async (): Promise<Case[]> => {
  const response = await api.get<CaseListResponse>("/cases/my-cases");

  return response.data.data;
};

// --------------------------------------------------
// Get a single case by ID
// GET /api/cases/:id
// --------------------------------------------------

export const getCaseById = async (caseId: string): Promise<Case> => {
  const response = await api.get<CaseResponse>(`/cases/${caseId}`);

  return response.data.data;
};

// --------------------------------------------------
// Update a case draft
// PATCH /api/cases/:id
// --------------------------------------------------

export const updateCaseDraft = async (
  caseId: string,
  data: UpdateCaseDraftInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(`/cases/${caseId}`, data);

  return response.data.data;
};

// --------------------------------------------------
// Submit a case
// PATCH /api/cases/:id/submit
// --------------------------------------------------

export const submitCase = async (caseId: string): Promise<Case> => {
  const response = await api.patch<CaseResponse>(`/cases/${caseId}/submit`);

  return response.data.data;
};

// --------------------------------------------------
// Get case activity history
// GET /api/cases/:id/history
// --------------------------------------------------

export const getCaseHistory = async (caseId: string) => {
  const response = await api.get<CaseHistoryResponse>(
    `/cases/${caseId}/history`,
  );

  return response.data.data;
};

// --------------------------------------------------
// Start case review
// PATCH /api/cases/:id/review/start
// --------------------------------------------------

export const startCaseReview = async (caseId: string): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/review/start`,
  );

  return response.data.data;
};

// --------------------------------------------------
// Forward case to the next review level
// PATCH /api/cases/:id/review/forward
// --------------------------------------------------

export const forwardCaseToNextLevel = async (
  caseId: string,
  data: ForwardCaseInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/review/forward`,
    data,
  );

  return response.data.data;
};

// --------------------------------------------------
// Return case for correction
// PATCH /api/cases/:id/review/return
// --------------------------------------------------

export const returnCaseForCorrection = async (
  caseId: string,
  data: CaseCommentInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/review/return`,
    data,
  );

  return response.data.data;
};

// --------------------------------------------------
// Complete administrative review
// PATCH /api/cases/:id/review/complete
// --------------------------------------------------

export const completeAdministrativeReview = async (
  caseId: string,
  data: CaseCommentInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/review/complete`,
    data,
  );

  return response.data.data;
};

// --------------------------------------------------
// Forward case for official approval
// PATCH /api/cases/:id/official-forward
// --------------------------------------------------

export const forwardForOfficialApproval = async (
  caseId: string,
  data: ForwardOfficialApprovalInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/official-forward`,
    data,
  );

  return response.data.data;
};

// --------------------------------------------------
// Reopen a completed case
// PATCH /api/cases/:id/reopen
// --------------------------------------------------

export const reopenCase = async (
  caseId: string,
  data: ReopenCaseInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/reopen`,
    data,
  );

  return response.data.data;
};

// --------------------------------------------------
// Save forwarding memo and authenticated user's signature snapshot
// PATCH /api/cases/:id/forwarding-memo
// --------------------------------------------------

export const saveCaseForwardingMemo = async (
  caseId: string,
  data: SaveCaseForwardingMemoInput,
): Promise<Case> => {
  const response = await api.patch<CaseResponse>(
    `/cases/${caseId}/forwarding-memo`,
    data,
  );

  return response.data.data;
};

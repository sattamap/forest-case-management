import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PORForm from "./PORForm";

import {
  getCaseById,
  getCaseHistory,
  startCaseReview,
  returnCaseForCorrection,
  forwardCaseToNextLevel,
  completeAdministrativeReview,
  forwardForOfficialApproval,
  reopenCase,
  saveCaseForwardingMemo,
} from "../../services/case.service";
import type {
  Case,
  CaseHistory,
  CaseUserAssignment,
} from "../../types/case.types";

import { useAuth } from "../../hooks/useAuth";

function getUserName(user: CaseUserAssignment): string {
  if (!user) return "Unknown";

  if (typeof user === "string") {
    return user;
  }

  return user.name;
}

function formatStatus(status: string): string {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value?: string | null): string {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-GB");
}

function getUserId(user: CaseUserAssignment): string | null {
  if (!user) return null;

  return typeof user === "string" ? user : user._id;
}

function CaseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [caseRecord, setCaseRecord] = useState<Case | null>(null);
  const [history, setHistory] = useState<CaseHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewComments, setReviewComments] = useState("");
  const [isReviewActionLoading, setIsReviewActionLoading] = useState(false);
  const [officialApprovalDestination, setOfficialApprovalDestination] =
    useState("");
  const [reopenReason, setReopenReason] = useState("");
  const [isSavingConservatorMemo, setIsSavingConservatorMemo] = useState(false);

  const [isSavingMagistrateMemo, setIsSavingMagistrateMemo] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadCase = async () => {
      if (!id) {
        setError("Invalid case ID.");
        setIsLoading(false);
        return;
      }

      try {
        const [caseData, historyData] = await Promise.all([
          getCaseById(id),
          getCaseHistory(id),
        ]);

        if (isMounted) {
          setCaseRecord(caseData);
          setHistory(historyData);
        }
      } catch (err) {
        console.error("Unable to load case details:", err);

        if (isMounted) {
          setError("Unable to load case details. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadCase();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-10 text-center text-slate-500">
          Loading case details...
        </div>
      </DashboardLayout>
    );
  }

  if (error && !caseRecord) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>

          <Link
            to="/cases"
            className="text-sm font-semibold text-green-800 hover:underline"
          >
            ← Back to Cases
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  if (!caseRecord) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            Case not found.
          </p>

          <Link
            to="/cases"
            className="text-sm font-semibold text-green-800 hover:underline"
          >
            ← Back to Cases
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const createdById =
    typeof caseRecord.createdBy === "string"
      ? caseRecord.createdBy
      : caseRecord.createdBy?._id;

  const isCaseOwner = createdById === user?.id;

  const assignedToId = getUserId(caseRecord.assignedTo);

  // Data Entry permissions
  const canEditCase =
    user?.role === "data_entry" &&
    isCaseOwner &&
    (caseRecord.status === "draft" ||
      (caseRecord.status === "returned" &&
        caseRecord.reviewLevel === null &&
        assignedToId === user.id));

  // Moderator permissions
  const isAssignedModerator =
    user?.role === "moderator" &&
    assignedToId === user.id &&
    caseRecord.reviewLevel === "moderator";

  const canStartReview =
    isAssignedModerator && caseRecord.status === "submitted";

  const canTakeReviewAction =
    isAssignedModerator && caseRecord.status === "under_review";

  const canCoordinateModeratorCorrection =
    isAssignedModerator && caseRecord.status === "returned";

  // Admin permissions
  const isAssignedAdmin =
    user?.role === "admin" &&
    assignedToId === user.id &&
    caseRecord.reviewLevel === "admin";

  const canStartAdminReview =
    isAssignedAdmin && caseRecord.status === "submitted";

  const canTakeAdminReviewAction =
    isAssignedAdmin && caseRecord.status === "under_review";

  const canCoordinateAdminCorrection =
    isAssignedAdmin && caseRecord.status === "returned";

  // Super Admin permissions
  const isAssignedSuperAdmin =
    user?.role === "super_admin" &&
    assignedToId === user.id &&
    caseRecord.reviewLevel === "super_admin";

  const canStartSuperAdminReview =
    isAssignedSuperAdmin && caseRecord.status === "submitted";

  const canTakeSuperAdminReviewAction =
    isAssignedSuperAdmin && caseRecord.status === "under_review";

  // Reopening is allowed only after administrative review completion.
  // Cases forwarded for official approval cannot be reopened here.
  const canReopenCase =
    user?.role === "super_admin" &&
    caseRecord.status === "closed" &&
    caseRecord.administrativeReviewStatus === "completed" &&
    caseRecord.officialApprovalStatus === "not_forwarded";

  // Start Moderator review
  const handleStartReview = async () => {
    if (!id) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await startCaseReview(id);
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
    } catch (err) {
      console.error("Unable to start case review:", err);
      setError("Unable to start case review. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Return case for correction
  const handleReturnForCorrection = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before returning the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to return this case for correction?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await returnCaseForCorrection(id, { comments });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to return case:", err);
      setError("Unable to return the case. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Forward Moderator review to Admin
  const handleForwardToAdmin = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before forwarding the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to forward this case to the Admin?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const forwardingText =
        caseRecord.formData.forwardingInformation?.toForestConservator
          ?.forwardingText?.trim() ||
        `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ${
          caseRecord.formData.officeInformation?.division ?? ""
        } বিভাগের বন সংরক্ষকের নিকট প্রেরিত হইল।`.trim();

      if (!forwardingText) {
        setError("Please enter the forwarding paragraph on Page 4 before forwarding.");
        return;
      }

      const updatedCase = await forwardCaseToNextLevel(id, {
        comments,
        forwardingText,
      });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to forward case:", err);
      setError("Unable to forward the case. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Start Admin review
  const handleStartAdminReview = async () => {
    if (!id) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await startCaseReview(id);
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
    } catch (err) {
      console.error("Unable to start Admin review:", err);
      setError("Unable to start Admin review. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Return Admin review to Moderator
  const handleReturnToModerator = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before returning the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to return this case to the Moderator?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await returnCaseForCorrection(id, { comments });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to return case to Moderator:", err);
      setError("Unable to return the case to the Moderator.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Forward Admin review to Super Admin
  const handleForwardToSuperAdmin = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before forwarding the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to forward this case to the Super Admin?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const forwardingText =
        caseRecord.formData.forwardingInformation?.toMagistrate
          ?.forwardingText?.trim() ||
        `সমন জারীর আবেদন পত্র এবং নিম্নে বর্ণিত দলিলাদিসহ ${
          caseRecord.formData.officeInformation?.revenueStation ?? ""
        } ম্যাজিস্ট্রেটের নিকট প্রেরিত হইল।`.trim();

      if (!forwardingText) {
        setError("Please enter the forwarding paragraph on Page 4 before forwarding.");
        return;
      }

      const updatedCase = await forwardCaseToNextLevel(id, {
        comments,
        forwardingText,
      });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to forward case to Super Admin:", err);
      setError("Unable to forward the case to Super Admin.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Start Super Admin review
  const handleStartSuperAdminReview = async () => {
    if (!id) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await startCaseReview(id);
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
    } catch (err) {
      console.error("Unable to start Super Admin review:", err);
      setError("Unable to start Super Admin review. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Return Super Admin review to Admin
  const handleReturnToAdmin = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter review comments before returning the case.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to return this case to the Admin?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await returnCaseForCorrection(id, { comments });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to return case to Admin:", err);
      setError("Unable to return the case to Admin. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Complete administrative review
  const handleCompleteAdministrativeReview = async () => {
    if (!id) return;

    const comments = reviewComments.trim();

    if (!comments) {
      setError("Please enter comments before completing the review.");
      return;
    }

    const confirmed = window.confirm(
      "Complete the administrative review? The case will become read-only.",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await completeAdministrativeReview(id, {
        comments,
      });

      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
    } catch (err) {
      console.error("Unable to complete administrative review:", err);
      setError("Unable to complete administrative review. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Forward case for official approval
  const handleForwardForOfficialApproval = async () => {
    if (!id) return;

    const destination = officialApprovalDestination.trim();
    const comments = reviewComments.trim();

    if (!destination) {
      setError("Please enter the official approval destination.");
      return;
    }

    if (!comments) {
      setError("Please enter comments before forwarding the case.");
      return;
    }

    const confirmed = window.confirm(
      `Forward this case for official approval to ${destination}?`,
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await forwardForOfficialApproval(id, {
        destination,
        comments,
      });

      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReviewComments("");
      setOfficialApprovalDestination("");
    } catch (err) {
      console.error("Unable to forward for official approval:", err);
      setError("Unable to forward the case for official approval.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  // Reopen completed case
  const handleReopenCase = async () => {
    if (!id) return;

    const reason = reopenReason.trim();

    if (reason.length < 10) {
      setError("Please provide a reopening reason of at least 10 characters.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to reopen this completed case?",
    );

    if (!confirmed) return;

    setIsReviewActionLoading(true);
    setError("");

    try {
      const updatedCase = await reopenCase(id, { reason });
      const updatedHistory = await getCaseHistory(id);

      setCaseRecord(updatedCase);
      setHistory(updatedHistory);
      setReopenReason("");
    } catch (err) {
      console.error("Unable to reopen case:", err);
      setError("Unable to reopen the case. Please try again.");
    } finally {
      setIsReviewActionLoading(false);
    }
  };

  const handleSaveForwardingMemo = async (
    target: "toForestConservator" | "toMagistrate",
    memoNumber: string,
    memoDate: string,
    forwardingText: string,
    signingMethod: "digital" | "physical_pending",
  ) => {
    if (!id) return;

    if (!memoNumber.trim() || !memoDate) {
      setError("Please enter both memo number and memo date.");
      return;
    }

    if (!forwardingText.trim()) {
      setError("Please enter the forwarding paragraph before saving the memo.");
      return;
    }

    const isConservatorMemo = target === "toForestConservator";

    const setSaving = isConservatorMemo
      ? setIsSavingConservatorMemo
      : setIsSavingMagistrateMemo;

    setSaving(true);
    setError("");

    try {
      const updatedCase = await saveCaseForwardingMemo(id, {
        target,
        memoNumber: memoNumber.trim(),
        memoDate,
        forwardingText: forwardingText.trim(),
        signingMethod,
      });

      setCaseRecord(updatedCase);

      alert(
        signingMethod === "digital"
          ? "Memo and digital signature saved successfully."
          : "Memo saved. Physical signature is pending.",
      );
    } catch (err) {
      console.error("Unable to save forwarding memo:", err);

      setError("Unable to save forwarding memo. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handlePrintPOR = () => {
    window.print();
  };

  console.log("Forwarding memo permissions:", {
    role: user?.role,
    userId: user?.id,
    assignedToId,
    reviewLevel: caseRecord.reviewLevel,
    status: caseRecord.status,
    isAssignedModerator,
    canTakeReviewAction,
  });

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Error message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Page heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/cases"
              className="text-sm font-medium text-green-800 hover:underline"
            >
              ← Back to Cases
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-slate-800">
              Case Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Case ID: {caseRecord._id}
            </p>
          </div>

          <div>
            {canEditCase && (
              <Link
                to={`/cases/${caseRecord._id}/edit`}
                className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900"
              >
                Edit POR
              </Link>
            )}

            <span className="ml-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
              {formatStatus(caseRecord.status)}
            </span>
          </div>
        </div>

        {/* Moderator review actions */}
        {(canStartReview ||
          canTakeReviewAction ||
          canCoordinateModeratorCorrection) && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-800">
              Moderator Review
            </h2>

            {canStartReview && (
              <div>
                <p className="mb-4 text-sm text-slate-600">
                  This case is assigned to you and is awaiting review. Start
                  reviewing it to enable the review actions.
                </p>

                <button
                  type="button"
                  onClick={() => void handleStartReview()}
                  disabled={isReviewActionLoading}
                  className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {isReviewActionLoading
                    ? "Starting review..."
                    : "Start Review"}
                </button>
              </div>
            )}

            {(canTakeReviewAction || canCoordinateModeratorCorrection) && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="moderatorReviewComments"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Review Comments
                    <span className="ml-1 text-red-600">*</span>
                  </label>

                  <textarea
                    id="moderatorReviewComments"
                    rows={6}
                    value={reviewComments}
                    onChange={(event) => setReviewComments(event.target.value)}
                    disabled={isReviewActionLoading}
                    placeholder="Enter your review observations or correction instructions..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Comments are required for both returning and forwarding.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleReturnForCorrection()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg border border-red-600 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Return for Correction"}
                  </button>

                  {!canCoordinateModeratorCorrection && (
                    <button
                      type="button"
                      onClick={() => void handleForwardToAdmin()}
                      disabled={isReviewActionLoading || !reviewComments.trim()}
                      className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
                    >
                      {isReviewActionLoading
                        ? "Processing..."
                        : "Forward to Admin"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Admin review actions */}
        {(canStartAdminReview ||
          canTakeAdminReviewAction ||
          canCoordinateAdminCorrection) && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-800">Admin Review</h2>

            {canStartAdminReview && (
              <div>
                <p className="mb-4 text-sm text-slate-600">
                  This case has been forwarded to you by the Moderator and is
                  awaiting Admin review.
                </p>

                <button
                  type="button"
                  onClick={() => void handleStartAdminReview()}
                  disabled={isReviewActionLoading}
                  className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {isReviewActionLoading
                    ? "Starting review..."
                    : "Start Admin Review"}
                </button>
              </div>
            )}

            {(canTakeAdminReviewAction || canCoordinateAdminCorrection) && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="adminReviewComments"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Admin Review Comments
                    <span className="ml-1 text-red-600">*</span>
                  </label>

                  <textarea
                    id="adminReviewComments"
                    rows={6}
                    value={reviewComments}
                    onChange={(event) => setReviewComments(event.target.value)}
                    disabled={isReviewActionLoading}
                    placeholder="Enter your Admin review observations or instructions..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Comments are required for both returning and forwarding.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleReturnToModerator()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg border border-red-600 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Return to Moderator"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleForwardToSuperAdmin()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Forward to Super Admin"}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Super Admin review actions */}
        {(canStartSuperAdminReview || canTakeSuperAdminReviewAction) && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-800">
              Super Admin Review
            </h2>

            {canStartSuperAdminReview && (
              <div>
                <p className="mb-4 text-sm text-slate-600">
                  This case has been forwarded by the Admin and is awaiting
                  final administrative review.
                </p>

                <button
                  type="button"
                  onClick={() => void handleStartSuperAdminReview()}
                  disabled={isReviewActionLoading}
                  className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {isReviewActionLoading
                    ? "Starting review..."
                    : "Start Super Admin Review"}
                </button>
              </div>
            )}

            {canTakeSuperAdminReviewAction && (
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="superAdminReviewComments"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Super Admin Review Comments
                    <span className="ml-1 text-red-600">*</span>
                  </label>

                  <textarea
                    id="superAdminReviewComments"
                    rows={5}
                    value={reviewComments}
                    onChange={(event) => setReviewComments(event.target.value)}
                    disabled={isReviewActionLoading}
                    placeholder="Enter your final administrative review comments..."
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-slate-100"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleReturnToAdmin()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg border border-red-600 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Return to Admin"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCompleteAdministrativeReview()}
                    disabled={isReviewActionLoading || !reviewComments.trim()}
                    className="rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                  >
                    {isReviewActionLoading
                      ? "Processing..."
                      : "Complete Administrative Review"}
                  </button>
                </div>

                {/* Official approval forwarding */}
                <div className="border-t border-slate-200 pt-5">
                  <h3 className="mb-3 font-semibold text-slate-800">
                    Forward for Official Approval
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="officialApprovalDestination"
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        Forwarding Destination
                        <span className="ml-1 text-red-600">*</span>
                      </label>

                      <input
                        id="officialApprovalDestination"
                        type="text"
                        value={officialApprovalDestination}
                        onChange={(event) =>
                          setOfficialApprovalDestination(event.target.value)
                        }
                        disabled={isReviewActionLoading}
                        placeholder="Enter the official destination"
                        className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-slate-100"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleForwardForOfficialApproval()}
                      disabled={
                        isReviewActionLoading ||
                        !officialApprovalDestination.trim() ||
                        !reviewComments.trim()
                      }
                      className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
                    >
                      {isReviewActionLoading
                        ? "Processing..."
                        : "Forward for Official Approval"}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    The destination and review comments are recorded in the case
                    activity history.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Reopen completed case */}
        {canReopenCase && (
          <section className="rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 font-semibold text-slate-800">
              Reopen Completed Case
            </h2>

            <p className="mb-4 text-sm text-slate-600">
              This case has completed administrative review. You can reopen it
              if further administrative action is necessary.
            </p>

            <label
              htmlFor="reopenReason"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Reason for Reopening
              <span className="ml-1 text-red-600">*</span>
            </label>

            <textarea
              id="reopenReason"
              rows={4}
              value={reopenReason}
              onChange={(event) => setReopenReason(event.target.value)}
              disabled={isReviewActionLoading}
              placeholder="Explain why this case needs to be reopened..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-100"
            />

            <p className="mt-1 text-xs text-slate-500">
              Minimum 10 characters. The reason will be recorded in the case
              activity history.
            </p>

            <button
              type="button"
              onClick={() => void handleReopenCase()}
              disabled={
                isReviewActionLoading || reopenReason.trim().length < 10
              }
              className="mt-4 rounded-lg bg-amber-600 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {isReviewActionLoading ? "Reopening..." : "Reopen Case"}
            </button>
          </section>
        )}

        {/* Workflow information */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">
            Workflow Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Review Level</p>
              <p className="mt-1 font-medium text-slate-800">
                {caseRecord.reviewLevel
                  ? formatStatus(caseRecord.reviewLevel)
                  : "None"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Administrative Review</p>
              <p className="mt-1 font-medium text-slate-800">
                {formatStatus(caseRecord.administrativeReviewStatus)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Official Approval</p>
              <p className="mt-1 font-medium text-slate-800">
                {formatStatus(caseRecord.officialApprovalStatus)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Created By</p>
              <p className="mt-1 font-medium text-slate-800">
                {getUserName(caseRecord.createdBy)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Assigned To</p>
              <p className="mt-1 font-medium text-slate-800">
                {getUserName(caseRecord.assignedTo)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Submitted At</p>
              <p className="mt-1 font-medium text-slate-800">
                {formatDate(caseRecord.submittedAt)}
              </p>
            </div>
          </div>
        </section>

        {/* Original POR Form - Read Only */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3 print:hidden">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Prosecution Offence Report
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                বাংলাদেশ ফরম নং ১৬৪৬ — পি.ও.আর মোকদ্দমা
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Complete four-page form displayed in read-only mode.
              </p>
            </div>

            <button
              type="button"
              onClick={handlePrintPOR}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              <span aria-hidden="true">🖨</span>
              Print POR
            </button>
          </div>
          <div
            id="por-print-area"
            className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            <PORForm
              formData={caseRecord.formData}
              onChange={(updatedFormData) =>
                setCaseRecord((current) =>
                  current ? { ...current, formData: updatedFormData } : current,
                )
              }
              readOnly={true}
              forwardingSignatures={caseRecord.forwardingSignatures}
              forwardingSignatureStatuses={
                caseRecord.forwardingSignatureStatuses
              }
              canEditConservatorMemo={canTakeReviewAction}
              canEditMagistrateMemo={canTakeAdminReviewAction}
              onSaveForwardingMemo={handleSaveForwardingMemo}
              isSavingConservatorMemo={isSavingConservatorMemo}
              isSavingMagistrateMemo={isSavingMagistrateMemo}
            />
          </div>
        </section>

        {/* Activity history */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-semibold text-slate-800">
            Case Activity History
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-slate-500">
              No activity history available.
            </p>
          ) : (
            <div className="space-y-5">
              {history.map((item, index) => (
                <div
                  key={`${item.action}-${item.performedAt}-${index}`}
                  className="border-l-2 border-green-700 pl-4"
                >
                  <p className="font-semibold text-slate-800">
                    {formatStatus(item.action)}
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    Performed by: {getUserName(item.performedBy)}
                  </p>

                  {item.comments && (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                      {item.comments}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(item.performedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <style>
        {`
    @media print {
      @page {
        size: legal;
        margin: 0;
      }

      /* Hide everything outside the POR form */
      body * {
        visibility: hidden !important;
      }

      #por-print-area,
      #por-print-area * {
        visibility: visible !important;
      }

      /* Hide the introductory heading */
      #por-print-area > div > div:first-child {
        display: none !important;
      }

      /* Main print container */
      #por-print-area {
        position: absolute !important;
        left: 0 !important;
        top: 0 !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        overflow: visible !important;
        background: white !important;
      }

      /* Remove decorative outer card styling from all four pages */
      #por-print-area section {
        display: block !important;
        width: 8.5in !important;
        min-width: 0 !important;
        max-width: none !important;
        min-height: 14in !important;
        margin: 0 auto !important;
        padding: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        background: white !important;
        overflow: visible !important;
      }

      /* Remove shadows and screen-width constraints from paper containers */
      #por-print-area section > div {
        box-sizing: border-box !important;
        width: 8.5in !important;
        min-width: 0 !important;
        max-width: none !important;
        min-height: 14in !important;
        margin: 0 auto !important;
        box-shadow: none !important;
        border: none !important;
        border-radius: 0 !important;
        background: white !important;
      }

      /* Remove horizontal scrolling and scrollbars */
      #por-print-area .overflow-x-auto,
      #por-print-area .overflow-auto {
        overflow: visible !important;
      }

      #por-print-area ::-webkit-scrollbar {
        display: none !important;
      }

      /* Keep each POR page on a separate legal sheet */
      #por-print-area section:not(:last-of-type) {
        break-after: page !important;
        page-break-after: always !important;
      }

      #por-print-area section:last-of-type {
        break-after: auto !important;
        page-break-after: auto !important;
      }

      /* Prevent unwanted splitting inside individual pages */
      #por-print-area section {
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      html,
      body {
        margin: 0 !important;
        padding: 0 !important;
        background: white !important;
      }
    }
  `}
      </style>
    </DashboardLayout>
  );
}

export default CaseDetailsPage;

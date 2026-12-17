import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PORForm from "./PORForm";

import type { Case } from "../../types/case.types";

import {
  createCase,
  getCaseById,
  updateCaseDraft,
  submitCase,
} from "../../services/case.service";

import { cleanPORDraftData } from "../../utils/porDraft.utils";

import {
  validatePORSubmission,
  type PORValidationError,
} from "../../utils/porSubmission.utils";

import type { PORDraftData } from "../../types/por.types";

interface FormLocationState {
  formData?: PORDraftData;
}

const initialFormData: PORDraftData = {
  formNumber: "1646",
};

function getLatestReturnComments(caseRecord: Case): string | null {
  const returnEntries = caseRecord.reviewHistory.filter(
    (item) => item.action === "returned" && item.comments?.trim(),
  );

  if (returnEntries.length === 0) {
    return null;
  }

  const latestReturn = returnEntries.reduce((latest, current) =>
    new Date(current.reviewedAt).getTime() >
    new Date(latest.reviewedAt).getTime()
      ? current
      : latest,
  );

  return latestReturn.comments.trim();
}

function CreateCasePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as FormLocationState | null;

  const [formData, setFormData] = useState<PORDraftData>(
    locationState?.formData ?? initialFormData,
  );

  const [caseId, setCaseId] = useState<string | null>(id ?? null);
  const [isLoading, setIsLoading] = useState(
    Boolean(id && !locationState?.formData),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [validationErrors, setValidationErrors] = useState<
    PORValidationError[]
  >([]);

  const [returnComments, setReturnComments] = useState<string | null>(null);

  // Load an existing case when editing.
  useEffect(() => {
    if (!id || locationState?.formData) {
      return;
    }

    let isMounted = true;

    const loadExistingCase = async () => {
      try {
        const existingCase = await getCaseById(id);

        if (!isMounted) return;

        if (
          existingCase.status !== "draft" &&
          existingCase.status !== "returned"
        ) {
          setError("This case is not available for editing.");
          return;
        }
        setFormData(existingCase.formData);
        setCaseId(existingCase._id);

        if (existingCase.status === "returned") {
          setReturnComments(getLatestReturnComments(existingCase));
        } else {
          setReturnComments(null);
        }
      } catch (err) {
        console.error("Unable to load case:", err);

        if (isMounted) {
          setError("Unable to load this case.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadExistingCase();

    return () => {
      isMounted = false;
    };
  }, [id, locationState?.formData]);

  // Handle form changes.
  const handleFormChange = (data: PORDraftData) => {
    setFormData(data);

    // Clear previous validation messages when the user edits the form.
    setValidationErrors([]);
    setError("");
    setSuccess("");
  };

  // Save draft.
  const handleSaveDraft = async () => {
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      const cleanedData = cleanPORDraftData(formData);

      let savedCase;

      if (caseId) {
        savedCase = await updateCaseDraft(caseId, cleanedData);
      } else {
        savedCase = await createCase(cleanedData);

        setCaseId(savedCase._id);

        navigate(`/cases/${savedCase._id}/edit`, {
          replace: true,
          state: { formData },
        });
      }

      setSuccess("খসড়াটি সফলভাবে সংরক্ষণ করা হয়েছে।");
    } catch (err) {
      console.error("Unable to save POR draft:", err);

      setError("খসড়া সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsSaving(false);
    }
  };

  // Submit POR for review.
  const handleSubmit = async () => {
    const confirmed = window.confirm(
      "আপনি কি নিশ্চিত যে POR ফরমটি পর্যালোচনার জন্য জমা দিতে চান?",
    );

    if (!confirmed) return;

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const cleanedData = cleanPORDraftData(formData);

      // Validate the complete POR before calling the backend.
      const errors = validatePORSubmission(cleanedData);

      setValidationErrors(errors);

      if (errors.length > 0) {
        setError(
          `ফরমে ${errors.length}টি প্রয়োজনীয় তথ্য অসম্পূর্ণ রয়েছে। লাল চিহ্নিত ঘরগুলো পূরণ করুন।`,
        );

        console.table(errors);

        return;
      }

      let currentCaseId = caseId;

      if (currentCaseId) {
        await updateCaseDraft(currentCaseId, cleanedData);
      } else {
        const createdCase = await createCase(cleanedData);

        currentCaseId = createdCase._id;
        setCaseId(currentCaseId);
      }

      await submitCase(currentCaseId);

      navigate(`/cases/${currentCaseId}`);
    } catch (err) {
      console.error("Unable to submit POR:", err);

      setError(
        "POR জমা দেওয়া যায়নি। প্রয়োজনীয় তথ্য সম্পূর্ণ আছে কি না যাচাই করুন।",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-10 text-center text-slate-500">
          POR ফরম লোড হচ্ছে...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Page heading */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {caseId ? "POR খসড়া সম্পাদনা" : "নতুন POR মোকদ্দমা"}
            </h1>

            <p className="mt-1 text-sm text-slate-500">বাংলাদেশ ফরম নং ১৬৪৬</p>

            {caseId && (
              <p className="mt-1 text-xs text-slate-500">Case ID: {caseId}</p>
            )}
          </div>

          <Link
            to="/cases"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            ← মোকদ্দমার তালিকা
          </Link>
        </div>

        {/* Returned case correction comments */}
        {returnComments && (
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-5">
            <div className="flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              <h2 className="font-semibold text-amber-900">
                Correction Required
              </h2>
            </div>

            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Reviewer's Comments
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-amber-950">
              {returnComments}
            </p>
          </section>
        )}

        {/* General error */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          >
            {success}
          </div>
        )}

        {/* POR form */}
        <PORForm
          formData={formData}
          onChange={handleFormChange}
          validationErrors={validationErrors}
        />

        {/* Form actions */}
        <div className="sticky bottom-0 z-10 flex flex-wrap justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
          <button
            type="button"
            onClick={() => void handleSaveDraft()}
            disabled={isSaving || isSubmitting}
            className="rounded-lg border border-green-800 px-5 py-3 text-sm font-semibold text-green-800 hover:bg-green-50 disabled:opacity-50"
          >
            {isSaving ? "সংরক্ষণ হচ্ছে..." : "খসড়া সংরক্ষণ"}
          </button>

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={isSaving || isSubmitting}
            className="rounded-lg bg-[#173d30] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
          >
            {isSubmitting ? "জমা হচ্ছে..." : "পর্যালোচনার জন্য জমা দিন"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateCasePage;

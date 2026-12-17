import { useState } from "react";
import type { PORDraftData, PORRichTextDocument } from "../../types/por.types";

import type { PORValidationError } from "../../utils/porSubmission.utils";
import { formatBanglaDate, formatBanglaDateTime } from "../../utils/date.utils";
import BanglaDateInput from "../../components/common/BanglaDateInput";

import RichTextEditor from "../../components/common/RichTextEditor";
import PORPageOneTemplate from "../../components/common/por/PORPageOneTemplate";
import type {
  CaseForwardingSignatures,
  CaseForwardingSignatureStatuses,
  ForwardingSignatureStatus,
} from "../../types/case.types";

const RequiredMark = () => (
  <span className="ml-1 text-red-600 print:hidden" aria-label="আবশ্যক">
    *
  </span>
);

const FieldError = ({
  field,
  validationErrors,
}: {
  field: string;
  validationErrors: PORValidationError[];
}) => {
  const message = validationErrors.find(
    (error) => error.field === field,
  )?.message;

  if (!message) return null;

  return (
    <p className="mt-1 text-xs text-red-600" role="alert">
      {message}
    </p>
  );
};

interface PORFormProps {
  formData: PORDraftData;
  onChange: (data: PORDraftData) => void;
  readOnly?: boolean;
  validationErrors?: PORValidationError[];

  forwardingSignatures?: CaseForwardingSignatures | null;
  forwardingSignatureStatuses?: CaseForwardingSignatureStatuses | null;

  canEditConservatorMemo?: boolean;
  canEditMagistrateMemo?: boolean;

  onSaveForwardingMemo?: (
    target: "toForestConservator" | "toMagistrate",
    memoNumber: string,
    memoDate: string,
    forwardingText: string,
    signingMethod: "digital" | "physical_pending",
  ) => void;

  isSavingConservatorMemo?: boolean;
  isSavingMagistrateMemo?: boolean;
}

function convertLegacyNarrative(narrative?: string): PORRichTextDocument {
  const paragraphs = (narrative ?? "")
    .split(/\n+/)
    .map((text) => text.trim())
    .filter(Boolean);

  return {
    type: "doc",
    content: paragraphs.length
      ? paragraphs.map((text) => ({
          type: "paragraph",
          content: [{ type: "text", text }],
        }))
      : [{ type: "paragraph" }],
  };
}

function ForwardingSignature({
  signature,
  status,
}: {
  signature?: {
    name: string;
    imageUrl: string;
    designation: string;
    signedAt: string;
  } | null;
  status?: ForwardingSignatureStatus;
}) {
  // Digital signature
  if (signature) {
    return (
      <div className="mb-2 flex flex-col items-center text-center">
        <img
          src={signature.imageUrl}
          alt={`${signature.name} signature`}
          className="mb-1 h-14 max-w-36 object-contain"
        />

        <p className="text-sm font-semibold">{signature.name}</p>
        <p className="text-xs">{signature.designation}</p>

        <p className="mt-1 text-[10px] text-slate-500 print:hidden">
          স্বাক্ষরের সময়: {formatBanglaDateTime(signature.signedAt)}
        </p>
      </div>
    );
  }

  // Physical signature is pending
  if (status === "pending_physical_signature") {
    return (
      <div className="mb-3 text-center text-xs font-medium text-amber-700 print:hidden">
        <span className="print:hidden">স্বাক্ষর প্রদান অপেক্ষমাণ</span>
      </div>
    );
  }

  // Physical signature has been confirmed
  if (status === "physically_signed") {
    return (
      <div className="mb-3 text-center text-xs font-medium text-green-700 print:hidden">
        স্বাক্ষর সম্পন্ন।
      </div>
    );
  }

  // No signature has been saved
  return (
    <div className="mb-3 text-center text-xs text-slate-500 print:hidden">
      স্বাক্ষর এখনো সংরক্ষণ করা হয়নি।
    </div>
  );
}

function PORForm({
  formData,
  onChange,
  readOnly = false,
  validationErrors = [],
  forwardingSignatures = null,
  forwardingSignatureStatuses = null,
  canEditConservatorMemo = false,
  canEditMagistrateMemo = false,
  onSaveForwardingMemo,
  isSavingConservatorMemo = false,
  isSavingMagistrateMemo = false,
}: PORFormProps) {
  const [conservatorMemoNumber, setConservatorMemoNumber] = useState(
    formData.forwardingInformation?.toForestConservator?.memoNumber ?? "",
  );

  const [conservatorMemoDate, setConservatorMemoDate] = useState(
    formData.forwardingInformation?.toForestConservator?.memoDate ?? "",
  );

  const [magistrateMemoNumber, setMagistrateMemoNumber] = useState(
    formData.forwardingInformation?.toMagistrate?.memoNumber ?? "",
  );

  const [magistrateMemoDate, setMagistrateMemoDate] = useState(
    formData.forwardingInformation?.toMagistrate?.memoDate ?? "",
  );
  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  const updateForwardingText = (
    target: "toForestConservator" | "toMagistrate",
    value: string,
  ) => {
    onChange({
      ...formData,
      forwardingInformation: {
        ...formData.forwardingInformation,
        [target]: {
          ...formData.forwardingInformation?.[target],
          forwardingText: value,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      <style>
        {`
          @media print {
            @page {
              size: legal;
              margin: 0;
            }

            .por-print-sheet {
              break-after: page;
              page-break-after: always;
              box-shadow: none !important;
              border: none !important;
              margin: 0 !important;
            }

            .por-print-sheet:last-of-type {
              break-after: auto;
              page-break-after: auto;
            }
          }
        `}
      </style>
      {/* Form heading */}
      <div className="print:hidden rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-semibold text-slate-600">
          বাংলাদেশ ফরম নং ১৬৪৬
        </p>

        <h1 className="mt-2 text-2xl font-bold text-green-900">
          পি.ও.আর মোকদ্দমা
        </h1>

        <p className="mt-2 text-sm text-slate-500">বন বিভাগ, বাংলাদেশ</p>
        <p className="mt-3 text-xs text-slate-500">
          <span className="text-red-600">*</span> চিহ্নিত তথ্য আবশ্যক
        </p>
      </div>

      {/* Page 1 - Fixed POR template */}
      <PORPageOneTemplate
        formData={formData}
        onChange={onChange}
        readOnly={readOnly}
        validationErrors={validationErrors}
      />

      {/* Page 2 - Detailed report: Legal paper */}
      <section className="overflow-x-auto rounded-xl border border-slate-300 bg-slate-100 p-3 shadow-sm">
        <div className="mx-auto box-border min-h-[14in] w-[8.5in] bg-white px-12 py-12 text-slate-900 shadow-md">
          <div className="mb-5 border-b border-slate-300 pb-3">
            <p className="text-left text-xs">বাংলাদেশ ফরম নং ১৬৪৬</p>
            <p className="mt-4 text-xs font-semibold text-green-800">
              পৃষ্ঠা ২
            </p>

            <h2 className="mt-2 text-lg font-bold text-center text-slate-800">
              সমস্ত ঘটনার বিস্তারিত বর্ণনা সম্বলিত পূর্ণ রিপোর্ট
              <RequiredMark />
            </h2>

            <p className="mt-2 text-xs text-center text-slate-600">
              অপরাধ সংঘটনের পর একদিনের মধ্যে প্রস্তুত করিতে হইবে।
            </p>
          </div>

          <div className="por-page-two-editor">
            <RichTextEditor
              content={
                formData.detailedReport?.content ??
                convertLegacyNarrative(formData.detailedReport?.narrative)
              }
              onChange={(content) =>
                onChange({
                  ...formData,
                  detailedReport: {
                    ...formData.detailedReport,
                    content,
                  },
                })
              }
              readOnly={readOnly}
            />
          </div>

          <FieldError
            validationErrors={validationErrors}
            field="detailedReport.narrative"
          />
        </div>
      </section>

      {/* Page 3 - Statement of accused: Legal paper */}
      <section className="overflow-x-auto rounded-xl border border-slate-300 bg-slate-100 p-3 shadow-sm">
        <div className="mx-auto box-border min-h-[14in] w-[8.5in] bg-white px-12 py-12 text-slate-900 shadow-md">
          <div className="mb-5 border-b border-slate-300 pb-3">
            <p className="text-left text-xs">বাংলাদেশ ফরম নং ১৬৪৬</p>
            <p className="mt-4 text-xs font-semibold text-green-800">
              পৃষ্ঠা ৩
            </p>

            <h2 className="mt-2 text-lg font-bold text-slate-800">
              আসামীর জবানবন্দী
            </h2>
          </div>

          <label className={labelClass}>আসামীর জবানবন্দী</label>

          <textarea
            className="min-h-[9in] w-full resize-none border-0 bg-transparent p-0 text-sm leading-8 text-slate-900 outline-none focus:ring-0 disabled:opacity-100"
            value={formData.accusedStatement ?? ""}
            onChange={(e) =>
              onChange({
                ...formData,
                accusedStatement: e.target.value,
              })
            }
            disabled={readOnly}
            placeholder="আসামীর জবানবন্দী লিখুন..."
          />
        </div>
      </section>

      {/* Page 4 - Official forwarding template */}
      <section className="por-print-sheet overflow-x-auto rounded-xl border border-slate-300 bg-slate-100 p-3 shadow-sm">
        <div className="mx-auto box-border min-h-[14in] w-[8.5in] bg-white px-12 py-12 text-slate-900 shadow-md">
          {/* Official heading */}
          <div className="mb-8 text-right">
            <p className="text-left text-xs">বাংলাদেশ ফরম নং ১৬৪৬</p>
          </div>

          <div className="mb-8 text-center">
            <h2 className="text-xl font-bold">বন বিভাগ, বাংলাদেশ</h2>
            <p className="text-sm font-semibold">
              {formData.officeInformation?.division ?? ""} ডিভিশন
            </p>
          </div>

          {/* Automatically populated information from Page 1 */}
          <div className="mb-10 ml-auto w-[65%] space-y-4 text-sm">
            <p className="flex flex-wrap items-center gap-2">
              <span className="whitespace-nowrap">পি.ও.আর মোকদ্দমা নং</span>

              {/* Fraction: part1 as numerator, part2 as denominator */}
              <span className="inline-flex w-28 flex-col items-center font-semibold">
                <span className="w-full border-b border-dotted border-slate-700 text-center">
                  {formData.officeInformation?.porNumber?.part1 ?? ""}
                </span>

                <span className="w-full text-center">
                  {formData.officeInformation?.porNumber?.part2 ?? ""}
                </span>
              </span>

              <span className="whitespace-nowrap">অব</span>

              <span className="min-w-20 border-b border-dotted border-slate-700 text-center font-semibold">
                {formData.officeInformation?.porNumber?.part3 ?? ""}
              </span>
            </p>

            <p>
              তারিখঃ{" "}
              <span className="inline-block min-w-40 border-b border-dotted border-slate-700 text-center">
                {formatBanglaDate(formData.officeInformation?.porDate)}
              </span>
            </p>

            <p className="text-center font-semibold">
              <span className="border-b border-dotted border-slate-700">
                {formData.officeInformation?.revenueStation ?? ""}
              </span>{" "}
              রাজস্ব মোকাম
            </p>

            <p className="text-center">
              <span className="border-b border-dotted border-slate-700">
                {formData.officeInformation?.range ?? ""}
              </span>{" "}
              রেঞ্জ
            </p>
          </div>

          {/* Forwarding to Forest Conservator */}
          <div className="mt-12 space-y-6 text-sm">
            <div className="ml-auto w-[55%] space-y-4">
              <p>
                স্মারক নংঃ{" "}
                <input
                  className="w-52 border-b border-dotted border-slate-700 bg-transparent outline-none"
                  value={conservatorMemoNumber}
                  onChange={(e) => setConservatorMemoNumber(e.target.value)}
                  disabled={readOnly && !canEditConservatorMemo}
                />
              </p>

              <p>
                তারিখঃ{" "}
                <BanglaDateInput
                  value={conservatorMemoDate}
                  onChange={setConservatorMemoDate}
                  disabled={readOnly && !canEditConservatorMemo}
                  ariaLabel="বন সংরক্ষকের স্মারক তারিখ নির্বাচন করুন"
                />
              </p>
            </div>

            <textarea
              className="mt-10 min-h-24 w-full resize-y border-b border-dotted border-slate-400 bg-transparent text-justify text-sm leading-8 text-slate-900 outline-none focus:border-green-700 print:hidden"
              value={
                formData.forwardingInformation?.toForestConservator
                  ?.forwardingText ??
                `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ........ বিভাগের...... বন সংরক্ষকের নিকট প্রেরিত হইল।`
              }
              onChange={(e) =>
                updateForwardingText("toForestConservator", e.target.value)
              }
              disabled={readOnly && !canEditConservatorMemo}
              placeholder="বন সংরক্ষকের নিকট প্রেরণের বিবরণ লিখুন..."
            />
            <p className="hidden whitespace-pre-wrap text-justify text-sm leading-8 print:block">
              {formData.forwardingInformation?.toForestConservator
                ?.forwardingText ??
                `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ .......
                 বিভাগের........ বন সংরক্ষকের নিকট প্রেরিত হইল।`}
            </p>

            <div className="mt-12 flex justify-end">
              <div className="w-52 text-center">
                <ForwardingSignature
                  signature={forwardingSignatures?.toForestConservator}
                  status={
                    forwardingSignatureStatuses?.toForestConservator.status
                  }
                />

                {canEditConservatorMemo && (
                  <div className="mb-4 flex flex-col items-center gap-2 print:hidden">
                    {/* Digital signature */}
                    <button
                      type="button"
                      onClick={() =>
                        onSaveForwardingMemo?.(
                          "toForestConservator",
                          conservatorMemoNumber,
                          conservatorMemoDate,
                          formData.forwardingInformation?.toForestConservator
                            ?.forwardingText ??
                            `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ........ বিভাগের...... বন সংরক্ষকের নিকট প্রেরিত হইল।`,
                          "digital",
                        )
                      }
                      disabled={
                        isSavingConservatorMemo ||
                        !conservatorMemoNumber.trim() ||
                        !conservatorMemoDate
                      }
                      className="rounded-lg bg-green-800 px-4 py-2 text-xs font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                    >
                      {isSavingConservatorMemo
                        ? "Saving..."
                        : "Save with Digital Signature"}
                    </button>

                    {/* Physical signature pending */}
                    <button
                      type="button"
                      onClick={() =>
                        onSaveForwardingMemo?.(
                          "toForestConservator",
                          conservatorMemoNumber,
                          conservatorMemoDate,
                          formData.forwardingInformation?.toForestConservator
                            ?.forwardingText ??
                            `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ........ বিভাগের...... বন সংরক্ষকের নিকট প্রেরিত হইল।`,
                          "physical_pending",
                        )
                      }
                      disabled={
                        isSavingConservatorMemo ||
                        !conservatorMemoNumber.trim() ||
                        !conservatorMemoDate
                      }
                      className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                      Save without Digital Signature
                    </button>
                  </div>
                )}

                <p className="font-semibold mb-10">ভারপ্রাপ্ত অফিসার</p>
                <p>
                  {formData.officeInformation?.revenueStation ?? ""} রাজস্ব
                  মোকাম
                </p>
                <p>{formData.officeInformation?.range ?? ""} রেঞ্জ</p>
              </div>
            </div>
          </div>       {/* Forwarding to Forest Conservator */}
          <div className="mt-12 space-y-6 text-sm">
            <div className="ml-auto w-[55%] space-y-4">
              <p>
                স্মারক নংঃ{" "}
                <input
                  className="w-52 border-b border-dotted border-slate-700 bg-transparent outline-none"
                  value={conservatorMemoNumber}
                  onChange={(e) => setConservatorMemoNumber(e.target.value)}
                  disabled={readOnly && !canEditConservatorMemo}
                />
              </p>

              <p>
                তারিখঃ{" "}
                <BanglaDateInput
                  value={conservatorMemoDate}
                  onChange={setConservatorMemoDate}
                  disabled={readOnly && !canEditConservatorMemo}
                  ariaLabel="বন সংরক্ষকের স্মারক তারিখ নির্বাচন করুন"
                />
              </p>
            </div>

            <textarea
              className="mt-10 min-h-24 w-full resize-y border-b border-dotted border-slate-400 bg-transparent text-justify text-sm leading-8 text-slate-900 outline-none focus:border-green-700 print:hidden"
              value={
                formData.forwardingInformation?.toForestConservator
                  ?.forwardingText ??
                `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ........ বিভাগের...... বন সংরক্ষকের নিকট প্রেরিত হইল।`
              }
              onChange={(e) =>
                updateForwardingText("toForestConservator", e.target.value)
              }
              disabled={readOnly && !canEditConservatorMemo}
              placeholder="বন সংরক্ষকের নিকট প্রেরণের বিবরণ লিখুন..."
            />
            <p className="hidden whitespace-pre-wrap text-justify text-sm leading-8 print:block">
              {formData.forwardingInformation?.toForestConservator
                ?.forwardingText ??
                `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ .......
                 বিভাগের........ বন সংরক্ষকের নিকট প্রেরিত হইল।`}
            </p>

            <div className="mt-12 flex justify-end">
              <div className="w-52 text-center">
                <ForwardingSignature
                  signature={forwardingSignatures?.toForestConservator}
                  status={
                    forwardingSignatureStatuses?.toForestConservator.status
                  }
                />

                {canEditConservatorMemo && (
                  <div className="mb-4 flex flex-col items-center gap-2 print:hidden">
                    {/* Digital signature */}
                    <button
                      type="button"
                      onClick={() =>
                        onSaveForwardingMemo?.(
                          "toForestConservator",
                          conservatorMemoNumber,
                          conservatorMemoDate,
                          formData.forwardingInformation?.toForestConservator
                            ?.forwardingText ??
                            `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ........ বিভাগের...... বন সংরক্ষকের নিকট প্রেরিত হইল।`,
                          "digital",
                        )
                      }
                      disabled={
                        isSavingConservatorMemo ||
                        !conservatorMemoNumber.trim() ||
                        !conservatorMemoDate
                      }
                      className="rounded-lg bg-green-800 px-4 py-2 text-xs font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                    >
                      {isSavingConservatorMemo
                        ? "Saving..."
                        : "Save with Digital Signature"}
                    </button>

                    {/* Physical signature pending */}
                    <button
                      type="button"
                      onClick={() =>
                        onSaveForwardingMemo?.(
                          "toForestConservator",
                          conservatorMemoNumber,
                          conservatorMemoDate,
                          formData.forwardingInformation?.toForestConservator
                            ?.forwardingText ??
                            `জব্দ মালের রিপোর্টের কপি ও সময় জারীর জন্য আবেদন পত্রসহ ........ বিভাগের...... বন সংরক্ষকের নিকট প্রেরিত হইল।`,
                          "physical_pending",
                        )
                      }
                      disabled={
                        isSavingConservatorMemo ||
                        !conservatorMemoNumber.trim() ||
                        !conservatorMemoDate
                      }
                      className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                    >
                      Save without Digital Signature
                    </button>
                  </div>
                )}

                <p className="font-semibold mb-10">ভারপ্রাপ্ত অফিসার</p>
                <p>
                  {formData.officeInformation?.revenueStation ?? ""} রাজস্ব
                  মোকাম
                </p>
                <p>{formData.officeInformation?.range ?? ""} রেঞ্জ</p>
              </div>
            </div>
          </div>

          {/* Forwarding to Magistrate */}
          <div className="mt-16 space-y-6 text-sm">
            <div className="ml-auto w-[55%] space-y-4">
              <p>
                স্মারক নংঃ{" "}
                <input
                  className="w-52 border-b border-dotted border-slate-700 bg-transparent outline-none"
                  value={magistrateMemoNumber}
                  onChange={(e) => setMagistrateMemoNumber(e.target.value)}
                  disabled={readOnly && !canEditMagistrateMemo}
                />
              </p>

              <p>
                তারিখঃ{" "}
                <BanglaDateInput
                  value={magistrateMemoDate}
                  onChange={setMagistrateMemoDate}
                  disabled={readOnly && !canEditMagistrateMemo}
                  ariaLabel="ম্যাজিস্ট্রেটের স্মারক তারিখ নির্বাচন করুন"
                />
              </p>
            </div>

            <textarea
              className="mt-8 min-h-24 w-full resize-y border-b border-dotted border-slate-400 bg-transparent text-justify text-sm leading-8 text-slate-900 outline-none focus:border-green-700 print:hidden"
              value={
                formData.forwardingInformation?.toMagistrate?.forwardingText ??
                "সমন জারীর আবেদন পত্র এবং নিয়ে বর্ণিত দলিলাদিসহ ম্যাজিস্ট্রেটের নিকট প্রেরিত হইল।"
              }
              onChange={(e) =>
                updateForwardingText("toMagistrate", e.target.value)
              }
              disabled={readOnly && !canEditMagistrateMemo}
              placeholder="ম্যাজিস্ট্রেটের নিকট প্রেরণের বিবরণ লিখুন..."
            />
            <p className="hidden whitespace-pre-wrap text-justify text-sm leading-8 print:block">
              {formData.forwardingInformation?.toMagistrate?.forwardingText ??
                `সমন জারীর আবেদন পত্র এবং নিম্নে বর্ণিত দলিলাদিসহ ${
                  formData.officeInformation?.revenueStation ?? ""
                } ম্যাজিস্ট্রেটের নিকট প্রেরিত হইল।`}
            </p>

            <div className="mt-12 flex justify-end">
              <div className="w-56 text-center">
                <ForwardingSignature
                  signature={forwardingSignatures?.toMagistrate}
                  status={forwardingSignatureStatuses?.toMagistrate.status}
                />
                {canEditMagistrateMemo && (
                  <div className="mb-4 flex flex-wrap gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={() =>
                        onSaveForwardingMemo?.(
                          "toMagistrate",
                          magistrateMemoNumber,
                          magistrateMemoDate,
                          formData.forwardingInformation?.toMagistrate
                            ?.forwardingText ??
                            `সমন জারীর আবেদন পত্র এবং নিম্নে বর্ণিত দলিলাদিসহ ${
                              formData.officeInformation?.revenueStation ?? ""
                            } ম্যাজিস্ট্রেটের নিকট প্রেরিত হইল।`,
                          "digital",
                        )
                      }
                      disabled={
                        isSavingMagistrateMemo ||
                        !magistrateMemoNumber.trim() ||
                        !magistrateMemoDate
                      }
                      className="rounded-lg bg-green-800 px-4 py-2 text-xs font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                    >
                      {isSavingMagistrateMemo
                        ? "Saving..."
                        : "Save with Digital Signature"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSaveForwardingMemo?.(
                          "toMagistrate",
                          magistrateMemoNumber,
                          magistrateMemoDate,
                          formData.forwardingInformation?.toMagistrate
                            ?.forwardingText ??
                            `সমন জারীর আবেদন পত্র এবং নিম্নে বর্ণিত দলিলাদিসহ ${
                              formData.officeInformation?.revenueStation ?? ""
                            } ম্যাজিস্ট্রেটের নিকট প্রেরিত হইল।`,
                          "physical_pending",
                        )
                      }
                      disabled={
                        isSavingMagistrateMemo ||
                        !magistrateMemoNumber.trim() ||
                        !magistrateMemoDate
                      }
                      className="rounded-lg bg-gray-700 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      {isSavingMagistrateMemo
                        ? "Saving..."
                        : "Save without Digital Signature"}
                    </button>
                  </div>
                )}

                <p className="font-semibold">বন সংরক্ষক,</p>
                <p className="font-semibold">ভারপ্রাপ্ত অফিসার</p>
                <p>................................ ডিভিশন</p>
              </div>
            </div>
          </div>

          {/* Official form references */}
          <div className="mt-12 space-y-2 text-xs">
            <p>এস.আর.ও(এম) ১৫৬/৭৫-৮৪৭, তাং ৯-৯-১৯৭৫</p>
            <p>রা.এস.এম-৯৭/৯৮-১০০৬০ এক্র- ১ লক্ষ কপি, ১৯৯৭।</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PORForm;

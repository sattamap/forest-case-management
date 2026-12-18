import type {
  PORDraftData,
  PORAccusedDraft,
  PORNumber,
} from "../../../types/por.types";
import type { PORValidationError } from "../../../utils/porSubmission.utils";
import BanglaDateInput from "../BanglaDateInput";
import BanglaTimeInput from "../BanglaTimeInput";

interface PORPageOneTemplateProps {
  formData: PORDraftData;
  onChange: (data: PORDraftData) => void;
  readOnly?: boolean;
  validationErrors?: PORValidationError[];
}

const NOT_APPLICABLE = "প্রযোজ্য নয়";

const RequiredMark = () => (
  <span className="ml-1 font-bold text-red-600 print:hidden" title="আবশ্যক">
    *
  </span>
);

const ErrorText = ({
  field,
  validationErrors,
}: {
  field: string;
  validationErrors: PORValidationError[];
}) => {
  const message = validationErrors.find(
    (item) => item.field === field,
  )?.message;

  return message ? (
    <p className="mt-1 text-xs text-red-600">{message}</p>
  ) : null;
};

function PORPageOneTemplate({
  formData,
  onChange,
  readOnly = false,
  validationErrors = [],
}: PORPageOneTemplateProps) {
  const office = formData.officeInformation ?? {};
  const porNumber: PORNumber = office.porNumber ?? {
    part1: "",
    part2: "",
    part3: "",
  };
  const offence = formData.offenceInformation ?? {};
  const accusedPersons = formData.accusedPersons ?? [];
  const witnesses = formData.witnesses ?? [];

  const updateOffice = (
    field: "division" | "porDate" | "revenueStation" | "range",
    value: string,
  ) => {
    onChange({
      ...formData,
      officeInformation: { ...office, [field]: value },
    });
  };

  const updatePorNumber = (field: keyof PORNumber, value: string) => {
    onChange({
      ...formData,
      officeInformation: {
        ...office,
        porNumber: { ...porNumber, [field]: value },
      },
    });
  };

  const updateOffence = (
    field:
      | "offenceType"
      | "discoveryDateTime"
      | "offenceLocation"
      | "discoveredBy",
    value: string,
  ) => {
    onChange({
      ...formData,
      offenceInformation: { ...offence, [field]: value },
    });
  };

  const updateAccused = (
    index: number,
    field: keyof PORAccusedDraft,
    value: string,
  ) => {
    const updated = [...accusedPersons];

    updated[index] = {
      ...(updated[index] ?? {}),
      [field]: value,
    };

    onChange({ ...formData, accusedPersons: updated });
  };

  const addAccused = () => {
    onChange({
      ...formData,
      accusedPersons: [
        ...accusedPersons,
        {
          name: "",
          fatherName: "",
          village: "",
          policeStation: "",
          district: "",
        },
      ],
    });
  };

  const removeAccused = (index: number) => {
    onChange({
      ...formData,
      accusedPersons: accusedPersons.filter((_, i) => i !== index),
    });
  };

  const updateWitness = (index: number, value: string) => {
    const updated = [...witnesses];
    updated[index] = value;
    onChange({ ...formData, witnesses: updated });
  };

  const addWitness = () => {
    onChange({ ...formData, witnesses: [...witnesses, ""] });
  };

  const removeWitness = (index: number) => {
    onChange({
      ...formData,
      witnesses: witnesses.filter((_, i) => i !== index),
    });
  };

  const updateLaws = (value: string) => {
    onChange({ ...formData, applicableLawsAndSections: value });
  };

  const inputClass =
    "w-full min-w-0 border-0 border-b border-dotted border-slate-500 bg-transparent px-1 py-1 text-sm text-slate-900 outline-none focus:border-green-700 focus:border-b-2 disabled:text-slate-700";

  const labelClass = "shrink-0 text-sm font-semibold text-slate-800";

  return (
    <section className="overflow-x-auto rounded-xl border border-slate-300 bg-slate-100 p-3 shadow-sm">
      <div className="mx-auto min-w-[680px] max-w-[850px] bg-white px-10 py-12 text-slate-900 shadow-md sm:px-14">
        {/* Official form heading */}
        <div className="mb-8 text-center">
          <p className="text-xs text-left">বাংলাদেশ ফরম নং ১৬৪৬</p>
          <p className="mt-4 text-xs text-right font-semibold text-green-800 print:hidden">
            পৃষ্ঠা ১
          </p>

          <h1 className="mt-3 text-2xl font-bold">বন বিভাগ, বাংলাদেশ</h1>

          <div className="mx-auto mt-1 max-w-sm">
            <input
              className={`${inputClass} text-center`}
              value={office.division ?? ""}
              onChange={(e) => updateOffice("division", e.target.value)}
              disabled={readOnly}
              placeholder="............... বিভাগ"
            />
            <RequiredMark />
            <ErrorText
              field="officeInformation.division"
              validationErrors={validationErrors}
            />
          </div>

          <div className="mt-7 flex flex-wrap items-end justify-center gap-2 text-sm">
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className="whitespace-nowrap">
                পি.ও.আর মোকদ্দমা নং <RequiredMark />
              </span>

              {/* Fraction: part1 as numerator, part2 as denominator */}
              <div className="inline-flex w-28 flex-col items-center">
                <input
                  className="w-full border-b border-slate-600 bg-transparent text-center outline-none"
                  value={porNumber.part1 ?? ""}
                  onChange={(e) => updatePorNumber("part1", e.target.value)}
                  disabled={readOnly}
                />

                <input
                  className="w-full bg-transparent text-center outline-none"
                  value={porNumber.part2 ?? ""}
                  onChange={(e) => updatePorNumber("part2", e.target.value)}
                  disabled={readOnly}
                />
              </div>

              <span className="whitespace-nowrap">অব</span>

              {/* Part 3: financial year */}
              <input
                className="w-24 border-b border-dotted border-slate-600 bg-transparent text-center outline-none"
                value={porNumber.part3 ?? ""}
                onChange={(e) => updatePorNumber("part3", e.target.value)}
                disabled={readOnly}
              />
            </div>

            <span>
              তারিখ <RequiredMark />
            </span>
            <BanglaDateInput
              value={office.porDate}
              onChange={(value) => updateOffice("porDate", value)}
              disabled={readOnly}
              ariaLabel="POR তারিখ নির্বাচন করুন"
            />
          </div>

          <ErrorText
            field="officeInformation.porNumber.part1"
            validationErrors={validationErrors}
          />
          <ErrorText
            field="officeInformation.porNumber.part2"
            validationErrors={validationErrors}
          />
          <ErrorText
            field="officeInformation.porNumber.part3"
            validationErrors={validationErrors}
          />
          <ErrorText
            field="officeInformation.porDate"
            validationErrors={validationErrors}
          />

          <div className="mx-auto mt-7 flex max-w-md flex-col items-center gap-3">
            <div className="flex items-end justify-center gap-2">
              <input
                className={`${inputClass} w-auto min-w-[100px] max-w-full`}
                style={{
                  width: `${Math.max((office.revenueStation ?? "").length + 2, 10)}ch`,
                }}
                value={office.revenueStation ?? ""}
                onChange={(e) => updateOffice("revenueStation", e.target.value)}
                disabled={readOnly}
              />
              <span className={labelClass}>
                রাজস্ব মোকাম <RequiredMark />
              </span>
            </div>

            <ErrorText
              field="officeInformation.revenueStation"
              validationErrors={validationErrors}
            />

            <div className="flex items-end justify-center gap-2">
              <input
                className={`${inputClass} w-auto min-w-[100px] max-w-full`}
                style={{
                  width: `${Math.max((office.range ?? "").length + 2, 10)}ch`,
                }}
                value={office.range ?? ""}
                onChange={(e) => updateOffice("range", e.target.value)}
                disabled={readOnly}
              />
              <span className={labelClass}>
                রেঞ্জ <RequiredMark />
              </span>
            </div>

            <ErrorText
              field="officeInformation.range"
              validationErrors={validationErrors}
            />

            <h2 className="pt-2 font-bold underline underline-offset-4">
              অপরাধের ধরণ <RequiredMark />
            </h2>
          </div>
        </div>

        {/* Offence description */}
        <div className="space-y-5">
          <textarea
            rows={2}
            className="w-full resize-y border-0 border-b border-slate-700 bg-transparent px-2 text-center text-sm leading-8 outline-none focus:ring-0 disabled:text-slate-700"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, #334155 0px, #334155 1px, transparent 1px, transparent 32px)",
              backgroundSize: "100% 32px",
              backgroundRepeat: "repeat-y",
            }}
            value={offence.offenceType ?? ""}
            onChange={(e) => updateOffence("offenceType", e.target.value)}
            disabled={readOnly}
            placeholder="অপরাধের ধরণ লিখুন..."
          />

          <ErrorText
            field="offenceInformation.offenceType"
            validationErrors={validationErrors}
          />

          <div>
            <div className="flex flex-wrap items-end gap-2">
              <label className={labelClass}>
                অপরাধ উদ্ঘাটনের তারিখ ও সময়: <RequiredMark />
              </label>

              <div className="grid grid-cols-2 gap-3">
                {/* Date */}
                <BanglaDateInput
                  value={offence.discoveryDateTime}
                  onChange={(value) => {
                    if (!value) {
                      updateOffence("discoveryDateTime", "");
                      return;
                    }

                    const current = offence.discoveryDateTime
                      ? new Date(offence.discoveryDateTime)
                      : new Date();
                    const [year, month, day] = value.split("-").map(Number);
                    current.setFullYear(year, month - 1, day);
                    updateOffence("discoveryDateTime", current.toISOString());
                  }}
                  disabled={readOnly}
                  ariaLabel="অপরাধ উদ্ঘাটনের তারিখ নির্বাচন করুন"
                  className="w-full"
                />

                {/* Manually typed time in Bangla numerals (24-hour format) */}
                <BanglaTimeInput
                  value={offence.discoveryDateTime}
                  onChange={(value) =>
                    updateOffence("discoveryDateTime", value)
                  }
                  disabled={readOnly}
                  className={inputClass}
                />
              </div>
            </div>
            <ErrorText
              field="offenceInformation.discoveryDateTime"
              validationErrors={validationErrors}
            />
          </div>

          <div>
            <div className="flex items-end gap-2">
              <label className={labelClass}>
                অপরাধ সংঘটনের স্থান: <RequiredMark />
              </label>
              <input
                className={inputClass}
                value={offence.offenceLocation ?? ""}
                onChange={(e) =>
                  updateOffence("offenceLocation", e.target.value)
                }
                disabled={readOnly}
              />
            </div>
            <ErrorText
              field="offenceInformation.offenceLocation"
              validationErrors={validationErrors}
            />
          </div>

          <div>
            <div className="flex items-end gap-2">
              <label className={labelClass}>
                উদ্ঘাটনকারী: <RequiredMark />
              </label>
              <input
                className={inputClass}
                value={offence.discoveredBy ?? ""}
                onChange={(e) => updateOffence("discoveredBy", e.target.value)}
                disabled={readOnly}
              />
            </div>
            <ErrorText
              field="offenceInformation.discoveredBy"
              validationErrors={validationErrors}
            />
          </div>
        </div>

        {/* Applicable laws */}
        <div className="mt-10 text-center">
          <p className="font-semibold">
            বন আইন ও বাংলাদেশ দণ্ডবিধির ধারাসমূহের উল্লেখ।
          </p>
          <p className="text-xs">
            (বিভাগীয় বন কর্মকর্তার কর্তৃক পরে লিখিত হইবে)
          </p>

          <textarea
            rows={3}
            className="mt-3 w-full resize-y border-0 border-b border-slate-700 bg-transparent px-2 text-center text-sm leading-8 outline-none focus:ring-0 disabled:text-slate-700"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, #334155 0px, #334155 1px, transparent 1px, transparent 32px)",
              backgroundSize: "100% 32px",
              backgroundRepeat: "repeat-y",
            }}
            value={formData.applicableLawsAndSections ?? ""}
            onChange={(e) => updateLaws(e.target.value)}
            disabled={readOnly}
          />
        </div>

        {/* Accused persons */}
        <div className="mt-8">
          <h2 className="mb-3 text-center font-bold underline underline-offset-4">
            আসামিদের নাম
          </h2>

          <table className="w-full border-collapse text-center text-sm">
            <thead>
              <tr>
                <th rowSpan={2} className="border border-slate-700 p-2">
                  নাম <RequiredMark />
                </th>
                <th rowSpan={2} className="border border-slate-700 p-2">
                  পিতার নাম
                </th>
                <th colSpan={3} className="border border-slate-700 p-2">
                  বাসস্থান
                </th>
              </tr>
              <tr>
                <th className="border border-slate-700 p-2">গ্রাম</th>
                <th className="border border-slate-700 p-2">থানা</th>
                <th className="border border-slate-700 p-2">জেলা</th>
              </tr>
            </thead>

            <tbody>
              {accusedPersons.map((person, index) => (
                <tr key={index}>
                  {(
                    [
                      "name",
                      "fatherName",
                      "village",
                      "policeStation",
                      "district",
                    ] as const
                  ).map((field) => (
                    <td key={field} className="border border-slate-700 p-1">
                      <textarea
                        rows={1}
                        ref={(element) => {
                          if (element) {
                            element.style.height = "auto";
                            element.style.height = `${element.scrollHeight}px`;
                          }
                        }}
                        className="block w-full min-w-0 resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent px-1 py-2 text-center text-sm leading-7 outline-none focus:bg-green-50 disabled:text-slate-700"
                        value={person[field] ?? ""}
                        onChange={(e) => {
                          const textarea = e.currentTarget;

                          textarea.style.height = "auto";
                          textarea.style.height = `${textarea.scrollHeight}px`;

                          updateAccused(index, field, e.target.value);
                        }}
                        disabled={
                          readOnly ||
                          (field !== "name" && person[field] === NOT_APPLICABLE)
                        }
                      />

                      {field !== "name" && !readOnly && (
                        <label className="flex items-center justify-center gap-1 text-[10px] text-slate-600">
                          <input
                            type="checkbox"
                            checked={person[field] === NOT_APPLICABLE}
                            onChange={(e) =>
                              updateAccused(
                                index,
                                field,
                                e.target.checked ? NOT_APPLICABLE : "",
                              )
                            }
                          />
                          N/A
                        </label>
                      )}

                      <ErrorText
                        field={`accusedPersons.${index}.${field}`}
                        validationErrors={validationErrors}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <ErrorText
            field="accusedPersons"
            validationErrors={validationErrors}
          />

          {!readOnly && (
            <div className="mt-2 flex justify-between">
              <button
                type="button"
                onClick={addAccused}
                className="text-sm font-semibold text-green-800 hover:underline"
              >
                + আসামি যোগ করুন
              </button>

              {accusedPersons.length > 0 && (
                <button
                  type="button"
                  onClick={() => removeAccused(accusedPersons.length - 1)}
                  className="text-sm text-red-600 hover:underline"
                >
                  শেষ আসামি বাদ দিন
                </button>
              )}
            </div>
          )}
        </div>

        {/* Witnesses */}
        <div className="mt-8">
          <h2 className="mb-3 text-center font-bold underline underline-offset-4">
            সাক্ষীগণের নাম
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {witnesses.map((witness, index) => (
              <div key={index} className="flex items-end gap-1">
                <input
                  className={inputClass}
                  value={witness}
                  onChange={(e) => updateWitness(index, e.target.value)}
                  disabled={readOnly}
                />

                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => removeWitness(index)}
                    className="text-xs text-red-600"
                    title="সাক্ষী বাদ দিন"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {!readOnly && (
            <button
              type="button"
              onClick={addWitness}
              className="mt-2 text-sm font-semibold text-green-800 hover:underline"
            >
              + সাক্ষী যোগ করুন
            </button>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-slate-600">
          (প্রত্যেক আসামির স্বতন্ত্র বিবরণ সংযুক্ত করিতে হইবে)
        </p>
      </div>
    </section>
  );
}

export default PORPageOneTemplate;

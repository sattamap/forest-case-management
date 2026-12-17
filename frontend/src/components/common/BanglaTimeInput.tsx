import { useEffect, useState } from "react";

interface BanglaTimeInputProps {
  value?: string | null;
  onChange: (isoDateTime: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Manually typed 24-hour time input.
 * Accepts both English and Bangla numerals, displays Bangla numerals,
 * and keeps the full date-time value as an ISO string.
 */
const toEnglishDigits = (value: string) =>
  value.replace(/[০-৯]/g, (digit) =>
    String("০১২৩৪৫৬৭৮৯".indexOf(digit)),
  );

const toBanglaDigits = (value: string) =>
  value.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);

const getTimeFromIso = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return toBanglaDigits(
    `${String(date.getHours()).padStart(2, "0")}:${String(
      date.getMinutes(),
    ).padStart(2, "0")}`,
  );
};

function BanglaTimeInput({
  value,
  onChange,
  disabled = false,
  className = "",
}: BanglaTimeInputProps) {
  const [timeText, setTimeText] = useState(() => getTimeFromIso(value));

  useEffect(() => {
    setTimeText(getTimeFromIso(value));
  }, [value]);

  const handleChange = (rawValue: string) => {
    // Keep only digits and one colon; accept either Bengali or English digits.
    const normalized = toEnglishDigits(rawValue).replace(/[^\d:]/g, "");
    setTimeText(toBanglaDigits(normalized));

    const match = normalized.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return;

    const hours = Number(match[1]);
    const minutes = Number(match[2]);

    if (hours > 23 || minutes > 59) return;

    const current = value ? new Date(value) : new Date();
    if (Number.isNaN(current.getTime())) return;

    current.setHours(hours, minutes, 0, 0);
    onChange(current.toISOString());
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="ঘণ্টা:মিনিট (২৪ ঘণ্টা)"
      aria-label="অপরাধ উদ্ঘাটনের সময় (২৪ ঘণ্টা)"
      className={className}
      value={timeText}
      onChange={(event) => handleChange(event.target.value)}
      disabled={disabled}
    />
  );
}

export default BanglaTimeInput;

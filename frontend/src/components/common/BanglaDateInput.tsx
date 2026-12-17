import { formatBanglaDate, toDateInputValue } from "../../utils/date.utils";

interface BanglaDateInputProps {
  value?: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

/** Uses the native Gregorian calendar picker but displays the selected date only in Bangla. */
function BanglaDateInput({
  value,
  onChange,
  disabled = false,
  className = "",
  ariaLabel = "তারিখ নির্বাচন করুন",
}: BanglaDateInputProps) {
  const inputValue = toDateInputValue(value ?? "");

  return (
    <span className={`relative inline-flex min-w-36 items-center ${className}`}>
      <span
        className={`pointer-events-none min-w-0 border-b border-dotted border-slate-600 bg-transparent pr-7 text-sm ${
          inputValue ? "text-slate-900" : "text-slate-500"
        } ${disabled ? "opacity-70" : ""}`}
      >
        {inputValue ? formatBanglaDate(inputValue) : "তারিখ নির্বাচন করুন"}
      </span>

      <span className="pointer-events-none absolute right-1 text-slate-500" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      </span>

      <input
        type="date"
        value={inputValue}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={ariaLabel}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
    </span>
  );
}

export default BanglaDateInput;

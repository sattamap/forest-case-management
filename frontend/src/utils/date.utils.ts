/**
 * Date presentation helpers for Bangladesh POR documents.
 * Keep stored/API dates in ISO format; localize only for display.
 */

const BANGLA_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB-u-nu-beng", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

const BANGLA_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("bn-BD-u-nu-beng", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});

/** Format YYYY-MM-DD or an ISO datetime as a Bangla date. */
export const formatBanglaDate = (value?: string | Date | null): string => {
  if (!value) return "";

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else {
    const dateOnlyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    // Use midday UTC for date-only values to avoid timezone day shifts.
    date = dateOnlyMatch
      ? new Date(
          Date.UTC(
            Number(dateOnlyMatch[1]),
            Number(dateOnlyMatch[2]) - 1,
            Number(dateOnlyMatch[3]),
            12,
          ),
        )
      : new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "";
  return `${BANGLA_DATE_FORMATTER.format(date)} খ্রি:`;
};

/** Format an ISO datetime with Bangla date and localized time. */
export const formatBanglaDateTime = (value?: string | Date | null): string => {
  if (!value) return "";

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return BANGLA_DATE_TIME_FORMATTER.format(date);
};

/** Convert an ISO datetime to YYYY-MM-DD for a native date input. */
export const toDateInputValue = (value?: string | null): string => {
  if (!value) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

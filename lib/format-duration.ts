const DURATION_UNIT_REGEX =
  /\b(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?)\s*(days?|nights?|hours?|hrs?)\b/gi;

function normalizeEnglishUnit(valueText: string, rawUnit: string): string {
  const cleanRange = valueText.replace(/\s*([-–])\s*/g, "$1").trim();
  const isRange = /[-–]/.test(cleanRange);
  const numeric = Number(cleanRange.replace(",", "."));
  const singular = !isRange && Number.isFinite(numeric) && numeric === 1;
  const base = rawUnit.toLowerCase();

  let unit: string;
  if (base.startsWith("day")) {
    unit = singular ? "Day" : "Days";
  } else if (base.startsWith("night")) {
    unit = singular ? "Night" : "Nights";
  } else {
    unit = singular ? "Hour" : "Hours";
  }

  return `${cleanRange} ${unit}`;
}

export function formatTourDuration(
  duration?: string | null,
  durationInDays?: number | string | null,
): string {
  const trimmed = typeof duration === "string" ? duration.replace(/\s+/g, " ").trim() : "";
  if (trimmed) {
    return trimmed
      .replace(/\s*[/\\]\s*/g, " / ")
      .replace(DURATION_UNIT_REGEX, (_, valueText: string, rawUnit: string) =>
        normalizeEnglishUnit(valueText, rawUnit),
      );
  }

  const parsedDays =
    typeof durationInDays === "number"
      ? durationInDays
      : typeof durationInDays === "string" && /^\d+(?:\.\d+)?$/.test(durationInDays.trim())
        ? Number(durationInDays.trim())
        : NaN;

  if (Number.isFinite(parsedDays) && parsedDays > 0) {
    return `${parsedDays} ${parsedDays === 1 ? "Day" : "Days"}`;
  }

  return "";
}

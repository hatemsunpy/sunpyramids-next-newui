import { discoveryCopy } from "@/lib/discovery-copy";
import type { Locale } from "@/types/api";

export function ResultCount({ from, to, total, locale = "en" }: { from: number; to: number; total: number; locale?: Locale }) {
  const copy = discoveryCopy(locale);
  const template = total === 1 ? copy.singleResult : copy.multipleResults;
  const [beforeRange, beforeTotal, afterTotal] = template.split(/\{range\}|\{total\}/);
  return (
    <p className="results-headline">
      {beforeRange}<strong>{from}&ndash;{to}</strong>{beforeTotal}<strong>{total}</strong>{afterTotal}
    </p>
  );
}

import type { Tour } from "@/types/api";

export function isTourPriceOnRequest(amount: Tour["price"] | null, isInquiry?: boolean) {
  return Boolean(isInquiry) || (amount != null && String(amount).trim() !== "" && Number(amount) === 0);
}

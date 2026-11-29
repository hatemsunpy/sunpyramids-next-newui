"use client";

import { bookingCopy } from "@/lib/booking-copy";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/types/api";

export function TourBookingTrigger({ inquiry = false, locale = "en" }: { inquiry?: boolean; locale?: Locale }) {
  const copy = bookingCopy(locale);
  return (
    <button
      type="button"
      className="tour-hero-booking-trigger"
      onClick={() => window.dispatchEvent(new CustomEvent("tour:open-booking"))}
    >
      {inquiry ? copy.checkAvailability : copy.planThisTour}
      <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

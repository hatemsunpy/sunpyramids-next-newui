"use client";

import { useState } from "react";
import { toggleWishlist } from "@/lib/wishlist";
import { toast } from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import type { Locale, Tour } from "@/types/api";

export function useTourActions(tour: Pick<Tour, "id" | "title" | "wishlisted_exists"> | null, locale: Locale) {
  const tCopy = toastCopy(locale);
  const [actionMessage, setActionMessage] = useState("");
  const [isFavorite, setIsFavorite] = useState(Boolean(tour?.wishlisted_exists));
  const [isFavoritePending, setIsFavoritePending] = useState(false);

  async function shareTour() {
    const shareData = { title: tour?.title || "Sun Pyramids Tour", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(shareData.url);
        setActionMessage(tCopy.linkCopied);
        toast.success(tCopy.linkCopied);
      }
    } catch {
      setActionMessage(tCopy.shareCancelled);
    }
  }

  async function favoriteTour() {
    if (!tour?.id || isFavoritePending) return false;
    setIsFavoritePending(true);
    try {
      const res = await toggleWishlist(tour.id, locale);
      const nextFavorite = !isFavorite;
      setIsFavorite(nextFavorite);
      const feedback = res?.message || (nextFavorite ? tCopy.wishlistAdded : tCopy.wishlistRemoved);
      setActionMessage(feedback);
      toast.success(feedback);
      return true;
    } catch (error) {
      const raw = error instanceof Error ? error.message : "";
      const feedback =
        !raw.trim() || raw === "Please login to like the tour" ? tCopy.wishlistLoginRequired : raw;
      setActionMessage(feedback);
      toast.error(feedback);
      return false;
    } finally {
      setIsFavoritePending(false);
    }
  }

  return { actionMessage, favoriteTour, isFavorite, isFavoritePending, shareTour };
}

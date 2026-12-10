"use client";

import { useState } from "react";
import { TourDestinationsModal } from "@/components/tour/TourDestinationsModal";
import type { Locale, Tour } from "@/types/api";

export function TourHighlightsDestinations({ tour, locale }: { tour: Tour | null; locale: Locale }) {
  const [destinationsOpen, setDestinationsOpen] = useState(false);
  const featuredDestinations = tour?.destinations?.filter((d) => !d.global && d.enabled && d.featured) ?? [];
  const attractionDestinations = tour?.destinations?.filter((destination) => !destination.global && !destination.featured && destination.enabled) ?? [];
  const modalDestinations = attractionDestinations.length ? attractionDestinations : featuredDestinations;
  const attractionGroups = featuredDestinations
    .map((parent) => ({
      parent,
      children: tour?.destinations?.filter((d) => d.parent_id === parent.id && !d.global) ?? [],
    }))
    .filter((group) => group.children.length > 0);

  if (!modalDestinations.length && !attractionGroups.length) return null;

  return (
    <>
      {modalDestinations.length ? (
        <div className="tour-destination-story">
          <button
            type="button"
            className="tour-map-button"
            onClick={() => setDestinationsOpen(true)}
          >
            <span>Explore all destinations ({modalDestinations.length})</span>
            <span className="tour-map-button-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
      {attractionGroups.length ? (
        <div className="tour-attractions">
          {attractionGroups.map(({ parent, children }) => (
            <details key={parent.id} className="tour-attraction" open>
              <summary>{parent.title} Attractions</summary>
              <ul>
                {children.map((child) => (
                  <li key={child.id}>{child.title}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      ) : null}
      {tour && modalDestinations.length ? (
        <TourDestinationsModal tour={tour} locale={locale} destinations={modalDestinations} open={destinationsOpen} onClose={() => setDestinationsOpen(false)} />
      ) : null}
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

export type BlogHeading = {
  id: string;
  level: 2 | 3;
  title: string;
};

export function BlogTableOfContents({ headings }: { headings: BlogHeading[] }) {
  const [activeId, setActiveId] = useState(headings[0]?.id || "");
  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -62% 0px", threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [headings]);

  useEffect(() => {
    const nav = navRef.current;
    const activeLink = activeId ? linkRefs.current.get(activeId) : undefined;
    if (!nav || !activeLink || nav.scrollHeight <= nav.clientHeight) return;

    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const relativeTop = linkRect.top - navRect.top + nav.scrollTop;
    const relativeBottom = relativeTop + linkRect.height;
    const edgePadding = 16;
    const visibleTop = nav.scrollTop + edgePadding;
    const visibleBottom = nav.scrollTop + nav.clientHeight - edgePadding;

    if (relativeTop >= visibleTop && relativeBottom <= visibleBottom) return;

    const maxScrollTop = Math.max(0, nav.scrollHeight - nav.clientHeight);
    const targetTop = Math.max(
      0,
      Math.min(relativeTop - (nav.clientHeight - linkRect.height) / 2, maxScrollTop),
    );
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typeof nav.scrollTo === "function") {
      nav.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? "auto" : "smooth" });
    } else {
      nav.scrollTop = targetTop;
    }
  }, [activeId]);

  return (
    <nav ref={navRef} className="blog-post-toc-links" aria-label="Article sections">
      {headings.map((heading) => (
        <a
          ref={(node) => {
            if (node) linkRefs.current.set(heading.id, node);
            else linkRefs.current.delete(heading.id);
          }}
          className={`${heading.level === 3 ? "is-child " : ""}${activeId === heading.id ? "is-active" : ""}`}
          href={`#${heading.id}`}
          key={heading.id}
          onClick={() => setActiveId(heading.id)}
        >
          {heading.title}
        </a>
      ))}
    </nav>
  );
}

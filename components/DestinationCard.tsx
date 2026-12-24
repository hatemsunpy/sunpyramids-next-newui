import Image from "@/components/ResponsiveImage";
import Link from "next/link";
import type { ApiPage, Locale } from "@/types/api";
import { withLocale } from "@/lib/locales";
import { normalizeImageUrl } from "@/lib/responsive-image";

export function DestinationCard({
  destination,
  basePath,
  locale = "en",
  className = "",
  headingLevel = 2,
}: {
  destination: ApiPage;
  basePath: string;
  locale?: Locale;
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const slug = destination.slug || String(destination.id || "");
  const title = destination.title || destination.name || "Egypt Destination";
  const rawImage =
    destination.featured_image ||
    destination.image ||
    destination.banner ||
    "/images/mainBanner.webp";
  const image = normalizeImageUrl(rawImage);
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <article className={`destination-card ${className}`.trim()}>
      <Link href={withLocale(`${basePath}/${slug}`, locale)}>
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          loading="lazy"
        />
        <Heading>{title}</Heading>
        <span className="dest-cta" aria-hidden="true">
          Explore Tours &rarr;
        </span>
      </Link>
    </article>
  );
}

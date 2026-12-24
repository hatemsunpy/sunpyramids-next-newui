import { describe, expect, it } from "vitest";
import { normalizeImageUrl, remoteImageURL, responsiveImageSource } from "./responsive-image";

describe("responsive image helpers", () => {
  it("recognizes valid remote image URLs from allowed hosts", () => {
    const valid = "https://sunpyramidtours.com/uploads/pyramids.webp";
    const url = remoteImageURL(valid);
    expect(url).toBeDefined();
    expect(url?.hostname).toBe("sunpyramidtours.com");
  });

  it("rejects non-image extensions or disallowed hosts", () => {
    expect(remoteImageURL("https://evil.com/pic.webp")).toBeUndefined();
    expect(remoteImageURL("https://sunpyramidtours.com/script.js")).toBeUndefined();
    expect(remoteImageURL("/local/image.webp")).toBeUndefined();
    expect(remoteImageURL("http://sunpyramidtours.com/pic.webp")).toBeUndefined();
  });

  it("generates /media/image resize proxy URL for allowed sources", () => {
    const source = "https://sunpyramidtours.com/tours/cairo.jpg";
    const result = responsiveImageSource(source, 640);
    expect(result).toBe(`/media/image?url=${encodeURIComponent(source)}&w=640`);
  });

  it("returns unoptimized source unchanged when URL is local or invalid", () => {
    expect(responsiveImageSource("/images/banner.webp", 800)).toBe("/images/banner.webp");
    expect(responsiveImageSource("https://external.example.com/photo.png", 800)).toBe(
      "https://external.example.com/photo.png"
    );
  });

  it.each([128, 256])("serves the approved logo from the compact exact-aspect variant at width %i", (width) => {
    expect(responsiveImageSource("/images/logo.webp", width)).toBe("/images/logo-256.webp");
  });

  it.each([384, 500])("serves the approved logo from the exact-aspect variant at width %i", (width) => {
    expect(responsiveImageSource("/images/logo.webp", width)).toBe("/images/logo-500.webp");
  });

  it.each([501, 640, 1920])("keeps the original logo beyond the variant width at width %i", (width) => {
    expect(responsiveImageSource("/images/logo.webp", width)).toBe("/images/logo.webp");
  });

  it("keeps local URLs that are not the exact logo path untouched", () => {
    expect(responsiveImageSource("/images/logo.webp?q=1", 190)).toBe("/images/logo.webp?q=1");
    expect(responsiveImageSource("/images/logos.webp", 190)).toBe("/images/logos.webp");
    expect(responsiveImageSource("/images/banner.webp", 190)).toBe("/images/banner.webp");
  });
});

describe("normalizeImageUrl", () => {
  it("keeps already percent-encoded URLs unchanged without double-encoding", () => {
    const encoded = "https://cdn.sunpyramidstours.com/Events%20Photos/New%20Events%202027/new-year-egypt.webp";
    expect(normalizeImageUrl(encoded)).toBe(encoded);
  });

  it("percent-encodes unencoded spaces in remote URLs", () => {
    const raw = "https://cdn.sunpyramidstours.com/Events Photos/Featured/Abu Simbel Sun Festival - Feb 2026.webp";
    expect(normalizeImageUrl(raw)).toBe(
      "https://cdn.sunpyramidstours.com/Events%20Photos/Featured/Abu%20Simbel%20Sun%20Festival%20-%20Feb%202026.webp",
    );
  });

  it("normalizes mixed encoded and raw spaces without double-encoding", () => {
    const mixed = "https://cdn.sunpyramidstours.com/Events%20Photos/New Events 2027/ramadan-lanterns-cairo.webp";
    expect(normalizeImageUrl(mixed)).toBe(
      "https://cdn.sunpyramidstours.com/Events%20Photos/New%20Events%202027/ramadan-lanterns-cairo.webp",
    );
  });

  it("returns local paths and malformed http URLs unchanged without throwing", () => {
    expect(normalizeImageUrl("/images/mainBanner.webp")).toBe("/images/mainBanner.webp");
    expect(normalizeImageUrl("https://[invalid")).toBe("https://[invalid");
  });
});

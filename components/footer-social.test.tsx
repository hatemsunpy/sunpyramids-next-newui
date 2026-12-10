import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { Footer } from "@/components/Footer";
import type { PublicSiteSettings } from "@/types/api";

afterEach(() => {
  cleanup();
});

vi.mock("next/link", () => ({
  default: (props: { href: string; children: React.ReactNode } & Record<string, unknown>) =>
    createElement("a", { ...props, href: props.href }, props.children),
}));

vi.mock("@/components/TrustIndexLoader", () => ({
  TrustIndexLoader: () => null,
}));

const baseSettings: PublicSiteSettings = {
  siteTitle: "Sun Pyramids Tours",
  notificationEmails: ["info@sunpyramidstours.com"],
  socialLinks: [
    { type: "google-plus", url: "https://g.co/kgs/s17P2BR" },
    { type: "youtube", url: "https://www.youtube.com/channel/UCCsn" },
    { type: "tiktok", url: "https://vt.tiktok.com/ZSAdunkgH/" },
  ],
};

describe("Footer social links — Google Business Profile update", () => {
  it("renders google-plus setting URL with modern Google icon and Google label (never Google Plus)", () => {
    const { container } = render(<Footer locale="en" settings={baseSettings} />);
    const socialNav = screen.getByRole("navigation", { name: "Social links" });

    const googleLink = within(socialNav).getByRole("link", { name: "Google" });
    expect(googleLink).toHaveAttribute("href", "https://g.co/kgs/s17P2BR");
    expect(container.textContent).not.toContain("Google Plus");

    const googleImg = googleLink.querySelector("img");
    expect(googleImg).toHaveAttribute("src", "/icons/social/google.svg");
    expect(container.innerHTML).not.toContain("google-plus.svg");

    expect(within(socialNav).getByRole("link", { name: "YouTube" })).toBeInTheDocument();
    expect(within(socialNav).getByRole("link", { name: "TikTok" })).toBeInTheDocument();
  });

  it("also supports future google key from Laravel Settings", () => {
    render(
      <Footer
        locale="en"
        settings={{
          ...baseSettings,
          socialLinks: [{ type: "google", url: "https://g.co/kgs/s17P2BR" }],
        }}
      />,
    );
    const link = screen.getByRole("link", { name: "Google" });
    expect(link).toHaveAttribute("href", "https://g.co/kgs/s17P2BR");
    expect(link.querySelector("img")).toHaveAttribute("src", "/icons/social/google.svg");
  });
});

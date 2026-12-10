import "@/styles/interior.scss";
import { SiteShell } from "@/components/SiteShell";
import { AccountPage } from "@/components/ClonedNuxtPages";
import { profilePageMetadata } from "@/lib/account-metadata";

export const generateMetadata = () => profilePageMetadata("favourites", "en");

export default function Page() {
  return <SiteShell locale="en"><AccountPage view="favourites" /></SiteShell>;
}

import "@/styles/interior.scss";
import { SiteShell } from "@/components/SiteShell";
import { AccountPage } from "@/components/ClonedNuxtPages";
import { profilePageMetadata } from "@/lib/account-metadata";

export const generateMetadata = () => profilePageMetadata("settings", "en");

export default function Page() {
  return <SiteShell locale="en"><AccountPage view="settings" /></SiteShell>;
}

import "@/styles/interior.scss";
import { AuthPage } from "@/components/ClonedNuxtPages";
import { authPageMetadata } from "@/lib/account-metadata";

export const generateMetadata = () => authPageMetadata("reset-password", "en");

export default function Page() {
  return <AuthPage mode="reset-password" />;
}

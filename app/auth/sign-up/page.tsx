import "@/styles/interior.scss";
import { AuthPage } from "@/components/ClonedNuxtPages";
import { authPageMetadata } from "@/lib/account-metadata";

export const generateMetadata = () => authPageMetadata("sign-up", "en");

export default function Page() {
  return <AuthPage mode="sign-up" />;
}

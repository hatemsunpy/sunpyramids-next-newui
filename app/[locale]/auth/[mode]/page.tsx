import "@/styles/interior.scss";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthPage } from "@/components/ClonedNuxtPages";
import { authPageMetadata, type AuthMode } from "@/lib/account-metadata";
import { resolvePrefixedLocale } from "@/lib/route-helpers";

const modes = new Set<AuthMode>([
  "confirm-code",
  "create-password",
  "forget-password",
  "reset-password",
  "sign-in",
  "sign-up",
]);

type Props = { params: Promise<{ locale: string; mode: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolved = await params;
  const locale = await resolvePrefixedLocale(Promise.resolve({ locale: resolved.locale }));
  if (!modes.has(resolved.mode as AuthMode)) notFound();
  return authPageMetadata(resolved.mode as AuthMode, locale);
}

export default async function Page({ params }: Props) {
  const resolved = await params;
  const locale = await resolvePrefixedLocale(Promise.resolve({ locale: resolved.locale }));
  if (!modes.has(resolved.mode as AuthMode)) notFound();
  return <AuthPage mode={resolved.mode} locale={locale} />;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import PublicSiteShell from "@/components/public-site/public-site-shell";
import ToastProvider from "@/components/ui/toast-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "EcoCycle | Smart Waste Collection & Recycling",
    template: "%s | EcoCycle",
  },
  description:
    "Request waste collection, follow your pickup and discover more responsible recycling with EcoCycle.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // TEMPORARY: Set ECOCYCLE_TEST_GLOBAL_ERROR=true at runtime to test global-error.tsx.
  if (process.env.ECOCYCLE_TEST_GLOBAL_ERROR === "true") {
    throw new Error("Temporary EcoCycle global error boundary test.");
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <Suspense fallback={<div className="min-h-screen" />}>
            <PublicSiteShell>{children}</PublicSiteShell>
          </Suspense>
        </ToastProvider>
      </body>
    </html>
  );
}

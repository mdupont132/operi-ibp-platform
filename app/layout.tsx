import type { Metadata } from "next";
import "./globals.css";
import { PlatformProvider } from "@/lib/store";
import { Shell } from "@/components/AppShell";
import { CopilotProvider } from "@/components/AskOperi";

export const metadata: Metadata = {
  title: "Operi · Connected Planning Platform",
  description: "An AI-native integrated business planning (IBP) platform for multi-plant manufacturing — by Operi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PlatformProvider>
          <Shell>{children}</Shell>
          <CopilotProvider />
        </PlatformProvider>
      </body>
    </html>
  );
}

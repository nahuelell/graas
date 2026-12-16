import type { Metadata } from "next";
import { ThemeScript } from "@/components/admin/theme-toggle";
import { Feedback } from "@/components/admin/feedback";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel Graas" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="admin-root" data-admin-theme="dark" suppressHydrationWarning className="min-h-screen bg-ink text-white">
      <ThemeScript />
      {children}
      <Feedback />
    </div>
  );
}

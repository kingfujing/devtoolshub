import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — DevToolsHub",
  description:
    "How DevToolsHub handles your data: every tool runs locally in your browser, nothing you type is uploaded, and no personal information is collected.",
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}

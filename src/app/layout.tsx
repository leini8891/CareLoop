import type { Metadata } from "next";
import "./globals.css";

// System font stack only — no next/font/google. The hackathon venue network is
// unreliable, and next/font/google fetches from fonts.googleapis.com at build
// time, which would break `npm run build` offline. Font stack lives in globals.css.

export const metadata: Metadata = {
  title: "CareLoop SG",
  description:
    "Passive wearable monitoring + active multilingual check-in for healthy ageing. Hackathon demo — synthetic data only, non-diagnostic.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

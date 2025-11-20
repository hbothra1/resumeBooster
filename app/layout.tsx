import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resume Booster",
  description: "AI-powered resume editing tool that preserves formatting",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}


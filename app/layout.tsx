import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexusGuard — Sales Tax Nexus Tracking for E-Commerce",
  description:
    "Track your sales tax nexus exposure across all 45 states. Know exactly when you need to register, get velocity-based predictions, and avoid costly penalties. $19/mo.",
  openGraph: {
    title: "NexusGuard — Sales Tax Nexus Tracking",
    description: "Know before you owe. Track nexus thresholds across all 45 states.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}

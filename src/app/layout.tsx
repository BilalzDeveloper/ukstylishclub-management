import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ukstylishclub Management",
  description:
    "Operations console for UK Stylish Club — onboarding, catalog, orders, fulfillment, and analytics.",
  // iPhone: open full-screen from the home screen, with its own icon and name.
  appleWebApp: { capable: true, title: "UKSC", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#008060",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}

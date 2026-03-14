import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shelby Drive",
  description: "Google Drive-like app with Shelby upload wiring",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mock Reservation",
  description: "Mock Reservation Desk",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-mesh bg-cover">
        {children}
      </body>
    </html>
  );
}

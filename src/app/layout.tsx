import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/overpass";
import "./globals.css";

export const metadata: Metadata = {
  title: "Window seat",
  description: "Watch the view from the train for 30 seconds. How much did you really notice?",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

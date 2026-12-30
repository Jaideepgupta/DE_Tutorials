import type { Metadata } from "next";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Data Journey: a little game about data",
  description: "Collect data, clean it, build a star and make a dashboard. Eight tiny levels, no code.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

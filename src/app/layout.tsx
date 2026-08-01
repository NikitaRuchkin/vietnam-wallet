import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";

import "./globals.css";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
});

const sora = Sora({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vietnam Wallet",
  description: "Конвертер USD/RUB/VND, бюджет и траты для поездки во Вьетнам",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${sora.variable} dark h-full antialiased`}
    >
      <body className="min-h-full font-[family-name:var(--font-sans)] text-[var(--color-foreground)]">
        {children}
      </body>
    </html>
  );
}

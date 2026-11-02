import type { Metadata } from "next";
import { Cormorant, Inter } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s · ValorePay Admin",
    default: "ValorePay Admin",
  },
  description: "Administration for the ValorePay operations team.",
};

// cacheComponents requires instant = false for a root layout rendered per request.
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // CSP nonces only apply to pages rendered per request.
  await connection();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}

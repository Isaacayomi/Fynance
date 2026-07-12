import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";

import StoreProvider from "@/components/providers/StoreProvider";

import "./globals.css";

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fynance",
  description: "Keep track of your money and save for your future.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${publicSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Keep app state available across all routes. */}
        <StoreProvider>
          {children}
          {/* Global toast host used by auth and dashboard actions. */}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className:
                "rounded-2xl border border-[rgba(32,31,36,0.08)] bg-white text-sm text-(--color-primary-dark) shadow-[0_20px_60px_rgba(32,31,36,0.16)]",
              duration: 3000,
              success: {
                iconTheme: {
                  primary: "var(--color-accent-green)",
                  secondary: "#FFFFFF",
                },
              },
              error: {
                iconTheme: {
                  primary: "var(--color-accent-red)",
                  secondary: "#FFFFFF",
                },
              },
            }}
          />
        </StoreProvider>
      </body>
    </html>
  );
}

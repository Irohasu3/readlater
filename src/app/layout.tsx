import { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { AppProvider } from "@/lib/store";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";

// Import a client-only wrapper for Toaster
import ClientOnlyToaster from "@/components/client-only-toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "ReadLater",
  description: "Curate your reading list",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AppProvider>
          <TooltipProvider>
            {/* Client-only Toaster */}
            <ClientOnlyToaster />

            <Layout>
              {children} {/* pages go inside your header/footer layout */}
            </Layout>
          </TooltipProvider>
        </AppProvider>
      </body>
    </html>
  );
}

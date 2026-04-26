import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/providers/auth-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Workstation - Admin Panel",
  description: "A comprehensive admin panel for managing AI models, servers, providers, agents, and knowledge bases.",
  keywords: ["AI Workstation", "Admin Panel", "AI Management", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
  authors: [{ name: "AI Workstation Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "AI Workstation - Admin Panel",
    description: "Manage your AI infrastructure with precision",
    siteName: "AI Workstation",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Workstation - Admin Panel",
    description: "Manage your AI infrastructure with precision",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}

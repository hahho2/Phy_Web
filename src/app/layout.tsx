import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppLayout from "@/components/layout/AppLayout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Physics Exam Platform | School Assessment Suite",
  description: "An elegant, distraction-free online Physics assessment suite for high schools (Class 9 to 12). Offers real-time topic weakness reports, visual growth charts, and advanced anti-cheating browser locks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark" style={{ colorScheme: 'dark' }}>
      <body className={`${inter.className} min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-200`}>
        <AppLayout>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { AppLayout } from "@/components/layout/app-layout";
import { WebSocketProvider } from "@/context/websocket-context";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { WebSocketProvider } from "@/context/websocket-context";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "BAS World PMS",
  description: "BAS World Product Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden">
        <WebSocketProvider>
          <AppLayout>{children}</AppLayout>
          <Toaster position="bottom-right" />
        </WebSocketProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import StoreProvider from "./lib/redux/provider";
import { Suspense } from "react";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import { QueryProvider } from "@/components/admin/providers/queryProvider";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// Display face for headlines (see globals.css snippet: --font-display)
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Manzilein – Small-group trips & homestays across India",
  description:
    "Curated group departures and verified homestays for travellers who want to go beyond the usual itinerary.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#f5f7f4] font-sans text-[#14201c]">
        <Suspense fallback={null}>
          <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
            <StoreProvider>
              <QueryProvider>
                <Toaster richColors position="top-right" />
                <Header />
                {children}
                <Footer />
              </QueryProvider>
            </StoreProvider>
          </GoogleOAuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { AOSProvider } from "@/components/AOSProvider";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { ThemeProvider } from "@/context/ThemeContext";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Analytics, GTMNoScript } from "@/components/Analytics";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#e95220",
};

export const metadata: Metadata = {
  title: "Polymer & Plastic Resin Distributor | National Polymers FZ LLC",
  description:
    "National Polymers LLC FZ is an international polymer distribution & trading company specializing in Prime Virgin PP, HDPE, LDPE, LLDPE, PVC, PET, EVA, and PS resins from global petrochemical producers, with supplemental near-prime and recycled solutions.",
  keywords:
    "National Polymers FZ LLC, prime virgin polymers, polymer distributor Dubai, plastic resin supplier UAE, PP, HDPE, LDPE, LLDPE, PVC, PET, EVA, PS",
  icons: {
    icon: "https://www.nationalpolymersfz.com/assets/images/Logo/LOGO%20PNG.png",
    apple: "https://www.nationalpolymersfz.com/assets/images/Logo/LOGO%20PNG.png",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="font-montserrat antialiased bg-white text-gray-900 overflow-x-hidden min-h-screen w-full relative selection:bg-primary selection:text-white">
        <GTMNoScript />
        <Analytics />
        <ThemeProvider>
          <SiteSettingsProvider>
            <SmoothScrollProvider>
              <AOSProvider>
                {children}
                <WhatsAppButton />
              </AOSProvider>
            </SmoothScrollProvider>
          </SiteSettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

import { MEDIA_ASSETS } from "@/lib/supabase";

const SITE_URL = "https://hoodie.mefadratul.me";
const SITE_TITLE =
  "MATHEMATICS | Khulna University Mathematics Discipline Hoodie";
const SITE_DESCRIPTION =
  "Official Khulna University Mathematics Discipline Hoodie. Pullover ৳699, Full Zipper ৳749, Pre-Order ৳100 via bKash, Rocket, or Nagad. Order now and track your order anytime.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "KU Mathematics Hoodie",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: MEDIA_ASSETS.ogImage,
        width: 1200,
        height: 630,
        alt: "Khulna University Mathematics Discipline Hoodie: Pullover Front, Full Metal Zipper, and 1999 Back Stamp",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [MEDIA_ASSETS.ogImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="bg-[#050609] text-[#262a2d] antialiased selection:bg-[#f94137] selection:text-white">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MATHEMATICS | Khulna University Mathematics Discipline Hoodie",
  description:
    "380 GSM heavyweight fleece hoodie. Geometric chest typography and 1999 Khulna University Mathematics Discipline stamp.",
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

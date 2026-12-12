import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Aurelia Residences | Sculpted Glass, Suspended Serenity",
  description:
    "Explore Aurelia Residences in interactive 3D — two sculptural harborfront residential towers, floor-by-floor availability, architectural floor plans, 360° room tours, and private viewing appointments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable}`}
    >
      <body className="font-sans-ui bg-[#0b0d11] text-[#f4efe6] selection:bg-[#c8a46b]/30 selection:text-[#f4efe6]">
        {children}
      </body>
    </html>
  );
}

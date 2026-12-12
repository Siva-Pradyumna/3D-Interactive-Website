import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <body className="font-sans-ui bg-[#0b0d11] text-[#f4efe6] selection:bg-[#c8a46b]/30 selection:text-[#f4efe6]">
        {children}
      </body>
    </html>
  );
}

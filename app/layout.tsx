import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quill & Quay | Wholesale Jewellery",
  description: "Explore Quill & Quay’s wholesale jewellery catalogue for independent shops and resellers. Browse earrings, necklaces, rings, bracelets and coordinated sets.",
  openGraph: {
    title: "Quill & Quay | Wholesale Jewellery",
    description: "A curated jewellery catalogue for independent shops and resellers.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <body>{children}</body>
    </html>
  );
}

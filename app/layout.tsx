import type { Metadata } from "next";
import "./tailwind.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quill & Quay | Wholesale Collections",
  description: "Explore wholesale home decor, wooden toys, tote bags, fashion and jewellery for independent shops and resellers.",
  openGraph: {
    title: "Quill & Quay | Wholesale Collections",
    description: "Discover featured brands in home decor, wooden toys, tote bags, fashion and jewellery.",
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

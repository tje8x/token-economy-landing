import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://anvx.io"),
  title: "ANVX — Token Economy Intelligence",
  description:
    "Unified intelligence and execution across all your finances — LLM inference, APIs, cloud, cryptocurrencies, and traditional banking. Tens of providers, one engine.",
  openGraph: {
    title: "ANVX — Token Economy Intelligence",
    description:
      "Unified intelligence and execution across all your finances — LLM inference, APIs, cloud, cryptocurrencies, and traditional banking. Tens of providers, one engine.",
    url: "https://anvx.io",
    siteName: "ANVX",
    images: [
      {
        url: "/og",
        width: 1200,
        height: 630,
        type: "image/png",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ANVX — Token Economy Intelligence",
    description:
      "Unified intelligence and execution across all your finances — LLM inference, APIs, cloud, cryptocurrencies, and traditional banking.",
    images: ["/og"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ background: "#EDE8DB", color: "#2C2C2C" }}>{children}</body>
    </html>
  );
}

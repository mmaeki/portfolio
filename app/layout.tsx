import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import Nav from "@/components/Nav";
import { siteConfig, siteUrl } from "@/lib/site";
import "./globals.css";

/** Body font — headings use Times New Roman, set in tailwind.config.ts */
const roboto = Roboto({
  variable: "--font-body",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "maggie zhang",
    template: "%s",
  },
  description: siteConfig.searchDescription,
  authors: [{ name: siteConfig.name, url: siteUrl }],
  // link previews; the picture is app/opengraph-image.png
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

/** Runs before the first paint, so a page left in dark mode never flashes light */
const restoreTheme = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${roboto.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body className="flex min-h-full flex-col bg-surface font-body text-ink">
        <Nav />
        <main className="flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}

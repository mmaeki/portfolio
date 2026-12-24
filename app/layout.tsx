import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import Nav from "@/components/Nav";
import { siteConfig } from "@/lib/site";
import "./globals.css";

/** Body font — headings use Times New Roman, set in tailwind.config.ts */
const roboto = Roboto({
  variable: "--font-body",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} | Portfolio`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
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

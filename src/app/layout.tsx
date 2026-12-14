import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/Providers";
import { Navbar, NavbarFallback } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const TITLE = "SD Learn — Structures de données animées";
const DESCRIPTION =
  "Apprendre la complexité, les pointeurs, les tableaux, les tris, les listes et les piles avec des animations pas à pas, des exemples et des QCM.";

// Link preview: the image is src/app/opengraph-image.png (made from scripts/og/og.html).
// No metadataBase: on Vercel, Next.js builds the absolute image URL from VERCEL_PROJECT_PRODUCTION_URL.
export const metadata: Metadata = {
  title: {
    default: TITLE,
    template: "%s · SD Learn",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "SD Learn",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05060a" },
    { media: "(prefers-color-scheme: light)", color: "#f6f7fb" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-lab relative isolate flex min-h-full flex-col">
        <Providers>
          <a
            href="#contenu"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-elev focus:px-4 focus:py-2"
          >
            Aller au contenu
          </a>
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          <main id="contenu" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
        {/* Vercel Web Analytics (visitor count, no cookies); enable it in the Vercel project. Reads the URL, so under Suspense. */}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/server-api";
import { NavLinks } from "@/components/NavLinks";
import { PageViewTracker } from "@/components/PageViewTracker";
import { Logo } from "@/components/Logo";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

// Load fonts in the browser so production builds don't depend on Google Fonts availability.
const fontStylesheet = [
  "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700",
  "family=IBM+Plex+Sans:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700",
  "family=Inter:wght@100..900",
  "family=Merriweather:ital,wght@0,400;0,700;1,400;1,700",
  "family=Plus+Jakarta+Sans:wght@600;700;800",
  "family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700",
  "family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700",
  "display=swap",
].join("&");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_TITLE, description: SITE_DESCRIPTION, url: "/", locale: "en_IN" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
  // Google Search Console's "HTML tag" check: put GOOGLE_SITE_VERIFICATION in the APP_ENV secret.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#4f46e5" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <head>
        <link rel="stylesheet" href={fontStylesheet} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow">
          Skip to content
        </a>
        <header className="sticky top-0 z-30 overflow-clip bg-gradient-to-r from-brand-700 via-brand-600 to-violet-600 shadow-[0_8px_24px_-12px_rgb(79_70_229/0.6)] before:pointer-events-none before:absolute before:-right-16 before:-top-24 before:h-56 before:w-56 before:rounded-full before:bg-white/10 before:blur-2xl after:pointer-events-none after:absolute after:-bottom-24 after:left-1/3 after:h-40 after:w-72 after:rounded-full after:bg-fuchsia-400/20 after:blur-3xl">
          <div className="relative mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-2 px-4">
            <Link href={user ? "/dashboard" : "/"} aria-label={`${SITE_NAME} home`}>
              <Logo compact={!!user} onDark />
            </Link>
            <NavLinks signedIn={!!user} isAdmin={!!user?.isAdmin} />
          </div>
        </header>
        <main id="main">{children}</main>
        <PageViewTracker />
      </body>
    </html>
  );
}

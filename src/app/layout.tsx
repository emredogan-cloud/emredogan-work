import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { fontVariables } from '@/lib/fonts';
import { siteConfig } from '@/config/site.config';
import { Providers } from '@/providers';
import { SkipLink } from '@/components/ui/skip-link';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Grain } from '@/components/layout/grain';
import { WebGLStage } from '@/components/webgl/scene-mount';
import { personJsonLd, websiteJsonLd } from '@/lib/jsonld';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: siteConfig.titleTemplate,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.author.name, url: siteConfig.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.description}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: ['/opengraph-image'],
  },
  robots: siteConfig.indexable
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      }
    : { index: false, follow: false },
  category: 'technology',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: siteConfig.themeColor.dark },
    { media: '(prefers-color-scheme: light)', color: siteConfig.themeColor.light },
  ],
};

export default function RootLayout({ children }: { readonly children: React.ReactNode }) {
  // Analytics and Speed Insights are served from Vercel's edge; the scripts do
  // not exist anywhere else and requesting them produces two console 404s on
  // every local or self-hosted run. Mounting them only where they can resolve
  // keeps the console-cleanliness gate honest instead of teaching it to ignore
  // real 404s.
  const onVercel = Boolean(process.env['VERCEL_ENV']);

  return (
    // suppressHydrationWarning is scoped to <html> only, and exists solely
    // because next-themes writes data-theme via a blocking script before React
    // hydrates. Nothing else in the tree is permitted to suppress warnings.
    <html lang="en" dir="ltr" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Server-rendered structured data. Emitted here rather than injected
            on the client so crawlers that do not execute JS still see it. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
        />
      </head>
      <body className="bg-bg text-fg antialiased">
        <Providers>
          {/* First focusable element on the page (WCAG 2.4.1). */}
          <SkipLink />
          {/* THE single WebGL context, behind everything (R3). */}
          <WebGLStage />
          <Grain />
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </Providers>
        {onVercel ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}

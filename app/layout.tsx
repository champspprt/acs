import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { Toaster } from 'sonner'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

const siteName = process.env.NEXT_PUBLIC_STORE_NAME || 'ACS'
const rawSiteUrl = process.env.NEXT_PUBLIC_STORE_URL?.trim()
let metadataBase: URL | undefined
if (rawSiteUrl) {
  try {
    metadataBase = new URL(rawSiteUrl)
  } catch {
    metadataBase = undefined
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  ...(metadataBase ? { metadataBase } : {}),
  title: {
    default: `${siteName} | 1-of-1 Curated Sustainable Fashion`,
    template: `%s | ${siteName}`,
  },
  description:
    'Shop curated 1-of-1 vintage & streetwear drops. Verified quality, nationwide delivery, and fast WhatsApp checkout.',
  keywords: [
    'curated thrift',
    '1-of-1 fashion',
    'vintage streetwear',
    'sustainable fashion',
    'pre-loved clothing India',
    siteName,
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName,
    title: `${siteName} | 1-of-1 Curated Sustainable Fashion`,
    description:
      'Handpicked pre-loved & archival pieces. Each drop is listed once — when it is gone, it is gone.',
    images: [{ url: '/hero_bg.webp', width: 1400, height: 933, alt: `${siteName} archive` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} | 1-of-1 Curated Sustainable Fashion`,
    description:
      'Handpicked pre-loved & archival pieces. Fast WhatsApp checkout, nationwide delivery.',
    images: ['/hero_bg.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://champadmin.vercel.app" />
        <link rel="dns-prefetch" href="https://champadmin.vercel.app" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('theme');
                  var isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <ThemeProvider>
          {children}
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}

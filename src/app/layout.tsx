import type { Metadata, Viewport } from "next"
import { Atkinson_Hyperlegible, Barlow_Condensed } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { Providers } from "@/components/providers"
import { DictProvider } from "@/i18n/context"
import { getServerDict } from "@/i18n/server"

// Body: high legibility for phones in the workshop and for car owners alike.
const bodyFont = Atkinson_Hyperlegible({
  variable: "--font-body",
  weight: ["400", "700"],
  subsets: ["latin", "latin-ext"],
})

// Display: road-sign lettering for headings, plates and date stamps.
const displayFont = Barlow_Condensed({
  variable: "--font-display",
  weight: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
})

export const metadata: Metadata = {
  title: "Carnet - Service Records for Mechanics",
  description:
    "Track vehicles, clients, and the work you've performed. A simple service-record manager for auto mechanics.",
  appleWebApp: { capable: true, title: "Carnet", statusBarStyle: "default" },
}

// Matches the header (--card), so the phone's status bar blends into it.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8faf6" },
    { media: "(prefers-color-scheme: dark)", color: "#1a2433" },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { dict, locale } = await getServerDict()

  return (
    <html
      lang={locale}
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <DictProvider dict={dict} locale={locale}>
            {children}
            <Toaster richColors position="top-center" />
          </DictProvider>
        </Providers>
      </body>
    </html>
  )
}

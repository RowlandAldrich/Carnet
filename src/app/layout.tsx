import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { Providers } from "@/components/providers"
import { DictProvider } from "@/i18n/context"
import { getServerDict } from "@/i18n/server"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Carnet - Service Records for Mechanics",
  description:
    "Track vehicles, clients, and the work you've performed. A simple service-record manager for auto mechanics.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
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

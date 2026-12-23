"use client"

import { ThemeProvider } from "next-themes"

import { InstallProvider } from "@/components/install-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <InstallProvider>{children}</InstallProvider>
    </ThemeProvider>
  )
}

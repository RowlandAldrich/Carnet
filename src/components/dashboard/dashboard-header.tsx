import { type Locale } from "@/i18n/types"
import type { CurrencyCode } from "@/lib/utils/format"
import { Logo } from "@/components/brand/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageSelector } from "@/components/language-selector"
import { UserMenu } from "@/components/dashboard/user-menu"

interface DashboardHeaderProps {
  name: string
  email: string
  locale: Locale
  currencyChoice: CurrencyCode | null
}

export function DashboardHeader({ name, email, locale, currencyChoice }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          <LanguageSelector locale={locale} />
          <ThemeToggle />
          <UserMenu name={name} email={email} locale={locale} currencyChoice={currencyChoice} />
        </div>
      </div>
    </header>
  )
}

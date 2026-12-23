import { requireUser } from "@/lib/auth-utils"
import { getExchangeRates } from "@/lib/queries/exchange-rates"
import { getUserSettings } from "@/lib/queries/user"
import { LOCALE_CURRENCY } from "@/lib/utils/format"
import { getLocale } from "@/i18n/server"
import { CurrencyProvider } from "@/components/dashboard/currency-context"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { PushSync } from "@/components/dashboard/push-toggle"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, locale, rates] = await Promise.all([requireUser(), getLocale(), getExchangeRates()])
  const settings = await getUserSettings(user.id)

  return (
    <CurrencyProvider currency={settings.currency ?? LOCALE_CURRENCY[locale]} rates={rates}>
      <PushSync />
      <div className="flex min-h-screen flex-col bg-background">
        <DashboardHeader
          name={user.name ?? "Mechanic"}
          email={user.email ?? ""}
          locale={locale}
          currencyChoice={settings.currency}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>
      </div>
    </CurrencyProvider>
  )
}

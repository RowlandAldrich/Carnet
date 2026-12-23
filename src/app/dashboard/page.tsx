import type { Metadata } from "next"

import { requireUser } from "@/lib/auth-utils"
import {
  getRecordsSummary,
  getServiceRecords,
  type RecordsSortBy,
  type SortOrder,
} from "@/lib/queries/service-records"
import { getUserVehicleMakes } from "@/lib/queries/vehicles"
import { getOwnedVehicles } from "@/lib/queries/owned-vehicles"
import { getUserSettings } from "@/lib/queries/user"
import { getExchangeRates } from "@/lib/queries/exchange-rates"
import { LOCALE_CURRENCY } from "@/lib/utils/format"
import { getServerDict } from "@/i18n/server"
import { fmt } from "@/i18n/utils"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { SummaryCards } from "@/components/dashboard/summary-cards"
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs"
import { CurrencyProvider } from "@/components/dashboard/currency-context"

export const metadata: Metadata = {
  title: "Dashboard - Carnet",
}

type SearchParams = Record<string, string | string[] | undefined>

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const [user, { dict, locale }, params] = await Promise.all([
    requireUser(),
    getServerDict(),
    searchParams,
  ])

  const filter = {
    search: single(params.search),
    make: single(params.make),
    dateFrom: single(params.dateFrom),
    dateTo: single(params.dateTo),
    sortBy: single(params.sortBy) as RecordsSortBy | undefined,
    sortOrder: single(params.sortOrder) as SortOrder | undefined,
  }

  const [records, makes, summary, ownedVehicles, settings, rates] = await Promise.all([
    getServiceRecords(user.id, filter),
    getUserVehicleMakes(user.id),
    getRecordsSummary(user.id),
    getOwnedVehicles(user.id),
    getUserSettings(user.id),
    getExchangeRates(),
  ])

  const currency = settings.currency ?? LOCALE_CURRENCY[locale]
  const firstName = (user.name ?? "there").split(" ")[0]

  return (
    <CurrencyProvider currency={currency} rates={rates}>
    <div className="flex min-h-screen flex-col bg-background">
      <DashboardHeader
        name={user.name ?? "Mechanic"}
        email={user.email ?? ""}
        locale={locale}
        currencyChoice={settings.currency}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <div className="space-y-2">
          <h1 className="text-[31px] font-bold sm:text-[39px]">
            {fmt(dict.dashboard.welcome, { name: firstName })}
          </h1>
          <SummaryCards summary={summary} />
        </div>

        <DashboardTabs records={records} makes={makes} ownedVehicles={ownedVehicles} />
      </main>
    </div>
    </CurrencyProvider>
  )
}

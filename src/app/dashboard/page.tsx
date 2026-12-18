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
import { getServerDict } from "@/i18n/server"
import { fmt } from "@/i18n/dictionaries"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { SummaryCards } from "@/components/dashboard/summary-cards"
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs"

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

  const [records, makes, summary, ownedVehicles] = await Promise.all([
    getServiceRecords(user.id, filter),
    getUserVehicleMakes(user.id),
    getRecordsSummary(user.id),
    getOwnedVehicles(user.id),
  ])

  const firstName = (user.name ?? "there").split(" ")[0]

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <DashboardHeader
        name={user.name ?? "Mechanic"}
        email={user.email ?? ""}
        locale={locale}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {fmt(dict.dashboard.welcome, { name: firstName })}
          </h1>
          <p className="text-muted-foreground">{dict.dashboard.overview}</p>
        </div>

        <SummaryCards summary={summary} />

        <DashboardTabs records={records} makes={makes} ownedVehicles={ownedVehicles} />
      </main>
    </div>
  )
}

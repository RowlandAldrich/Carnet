"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Car, ClipboardList, Plus } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import type { OwnedVehicleWithDocuments } from "@/lib/queries/owned-vehicles"
import { useDict } from "@/i18n/context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NewServiceRecordForm } from "@/components/dashboard/new-service-record-form"
import { RecordsOverview } from "@/components/dashboard/records-overview"
import { MyCarsTab } from "@/components/dashboard/my-cars-tab"

interface DashboardTabsProps {
  records: ServiceRecordWithVehicle[]
  makes: string[]
  ownedVehicles: OwnedVehicleWithDocuments[]
}

// Binder index tabs: the active tab joins the sheet below it.
const triggerClass =
  "-mb-px h-auto flex-none rounded-t-[4px] rounded-b-none border border-transparent px-3 py-2 font-heading text-[17px] font-semibold sm:px-4 data-active:border-border data-active:border-b-card data-active:bg-card data-active:shadow-none! dark:data-active:border-border dark:data-active:border-b-card dark:data-active:bg-card"

const sheetClass = "rounded-b-[3px] border border-t-0 bg-card p-4 sm:p-6"

export function DashboardTabs({ records, makes, ownedVehicles }: DashboardTabsProps) {
  const searchParams = useSearchParams()
  const [tab, setTab] = useState(searchParams.get("tab") === "mycars" ? "mycars" : "records")
  const [justLoggedId, setJustLoggedId] = useState<string | null>(null)
  const { dict } = useDict()

  /** My Cars goes in the URL, so going back from a car returns to it. */
  function handleTabChange(next: string) {
    setTab(next)
    const params = new URLSearchParams(window.location.search)
    if (next === "mycars") params.set("tab", next)
    else params.delete("tab")
    const query = params.toString()
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname)
  }

  return (
    <Tabs value={tab} onValueChange={handleTabChange} className="gap-0">
      <TabsList className="w-full justify-start gap-1 overflow-x-auto overflow-y-hidden rounded-none border-b bg-transparent p-0 group-data-horizontal/tabs:h-auto">
        <TabsTrigger value="records" className={triggerClass}>
          <ClipboardList className="h-4 w-4" />
          {dict.dashboard.tabs.records}
        </TabsTrigger>
        <TabsTrigger value="new" className={triggerClass}>
          <Plus className="h-4 w-4" />
          {dict.dashboard.tabs.new}
        </TabsTrigger>
        <TabsTrigger value="mycars" className={triggerClass}>
          <Car className="h-4 w-4" />
          {dict.dashboard.tabs.myCars}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="records" className={sheetClass}>
        <RecordsOverview
          records={records}
          makes={makes}
          justLoggedId={justLoggedId}
          onAddRecord={() => setTab("new")}
        />
      </TabsContent>
      <TabsContent value="new" className={sheetClass}>
        <NewServiceRecordForm
          onCreated={(id) => {
            setJustLoggedId(id ?? null)
            setTab("records")
          }}
        />
      </TabsContent>
      <TabsContent value="mycars" className={sheetClass}>
        <MyCarsTab vehicles={ownedVehicles} />
      </TabsContent>
    </Tabs>
  )
}

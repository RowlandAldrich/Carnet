"use client"

import { useState } from "react"
import { Car, ClipboardList, Plus } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
import { useDict } from "@/i18n/context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NewServiceRecordForm } from "@/components/dashboard/new-service-record-form"
import { RecordsOverview } from "@/components/dashboard/records-overview"
import { MyCarsTab } from "@/components/dashboard/my-cars-tab"

interface DashboardTabsProps {
  records: ServiceRecordWithVehicle[]
  makes: string[]
  ownedVehicles: OwnedVehicle[]
}

export function DashboardTabs({ records, makes, ownedVehicles }: DashboardTabsProps) {
  const [tab, setTab] = useState("records")
  const { dict } = useDict()

  return (
    <Tabs value={tab} onValueChange={setTab} className="space-y-5">
      <TabsList>
        <TabsTrigger value="records">
          <ClipboardList className="h-4 w-4" />
          {dict.dashboard.tabs.records}
        </TabsTrigger>
        <TabsTrigger value="new">
          <Plus className="h-4 w-4" />
          {dict.dashboard.tabs.new}
        </TabsTrigger>
        <TabsTrigger value="mycars">
          <Car className="h-4 w-4" />
          {dict.dashboard.tabs.myCars}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="records">
        <RecordsOverview
          records={records}
          makes={makes}
          onAddRecord={() => setTab("new")}
        />
      </TabsContent>
      <TabsContent value="new">
        <NewServiceRecordForm onCreated={() => setTab("records")} />
      </TabsContent>
      <TabsContent value="mycars">
        <MyCarsTab vehicles={ownedVehicles} />
      </TabsContent>
    </Tabs>
  )
}

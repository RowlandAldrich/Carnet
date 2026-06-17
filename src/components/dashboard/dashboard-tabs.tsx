"use client"

import { useState } from "react"
import { ClipboardList, Plus } from "lucide-react"

import type { ServiceRecordWithVehicle } from "@/lib/queries/service-records"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NewServiceRecordForm } from "@/components/dashboard/new-service-record-form"
import { RecordsOverview } from "@/components/dashboard/records-overview"

interface DashboardTabsProps {
  records: ServiceRecordWithVehicle[]
  makes: string[]
}

export function DashboardTabs({ records, makes }: DashboardTabsProps) {
  const [tab, setTab] = useState("records")

  return (
    <Tabs value={tab} onValueChange={setTab} className="space-y-5">
      <TabsList>
        <TabsTrigger value="records">
          <ClipboardList className="h-4 w-4" />
          All records
        </TabsTrigger>
        <TabsTrigger value="new">
          <Plus className="h-4 w-4" />
          New record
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
    </Tabs>
  )
}

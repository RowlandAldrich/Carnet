"use client"

import { Car, ClipboardList, Users } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { RecordsSummary } from "@/lib/queries/service-records"
import { useDict } from "@/i18n/context"

export function SummaryCards({ summary }: { summary: RecordsSummary }) {
  const { dict } = useDict()

  const items = [
    {
      key: "totalRecords" as const,
      label: dict.dashboard.summary.records,
      icon: ClipboardList,
    },
    {
      key: "totalVehicles" as const,
      label: dict.dashboard.summary.vehicles,
      icon: Car,
    },
    {
      key: "totalClients" as const,
      label: dict.dashboard.summary.clients,
      icon: Users,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {items.map(({ key, label, icon: Icon }) => (
        <Card key={key}>
          <CardContent className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-semibold leading-none">
                {summary[key]}
              </p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

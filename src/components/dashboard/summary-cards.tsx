import { Car, ClipboardList, Users } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { RecordsSummary } from "@/lib/queries/service-records"

const items = [
  {
    key: "totalRecords" as const,
    label: "Service records",
    icon: ClipboardList,
  },
  { key: "totalVehicles" as const, label: "Vehicles", icon: Car },
  { key: "totalClients" as const, label: "Clients", icon: Users },
]

export function SummaryCards({ summary }: { summary: RecordsSummary }) {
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

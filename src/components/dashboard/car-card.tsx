"use client"

import { Pencil, Trash2 } from "lucide-react"

import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface CarCardProps {
  vehicle: OwnedVehicle
  onEdit: (vehicle: OwnedVehicle) => void
  onDelete: (vehicle: OwnedVehicle) => void
}

export function CarCard({ vehicle, onEdit, onDelete }: CarCardProps) {
  const { dict } = useDict()
  const c = dict.common

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold leading-tight">
              {vehicle.make} {vehicle.model}
            </p>
            <p className="text-sm text-muted-foreground">{vehicle.year}</p>
          </div>
          <Badge variant="secondary" className="font-mono">
            {vehicle.licensePlate}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => onEdit(vehicle)}
          >
            <Pencil className="h-4 w-4" />
            {c.edit}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="h-8 px-2"
            onClick={() => onDelete(vehicle)}
          >
            <Trash2 className="h-4 w-4" />
            {c.delete}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

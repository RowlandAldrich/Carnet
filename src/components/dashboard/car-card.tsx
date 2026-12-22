"use client"

import { Pencil, Trash2 } from "lucide-react"

import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { LicensePlate } from "@/components/brand/license-plate"

interface CarCardProps {
  vehicle: OwnedVehicle
  onEdit: (vehicle: OwnedVehicle) => void
  onDelete: (vehicle: OwnedVehicle) => void
}

/** A car in the household list, led by its plate. */
export function CarCard({ vehicle, onEdit, onDelete }: CarCardProps) {
  const { dict } = useDict()
  const c = dict.common

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
      <div className="sm:w-44">
        <LicensePlate plate={vehicle.licensePlate} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[20px] font-semibold">
          {vehicle.make} {vehicle.model}
        </h3>
        <p className="text-sm text-muted-foreground">{vehicle.year}</p>
      </div>
      <div className="-ml-2 flex items-center gap-1 sm:ml-0">
        <Button variant="ghost" size="sm" onClick={() => onEdit(vehicle)}>
          <Pencil />
          {c.edit}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(vehicle)}
        >
          <Trash2 />
          {c.delete}
        </Button>
      </div>
    </li>
  )
}

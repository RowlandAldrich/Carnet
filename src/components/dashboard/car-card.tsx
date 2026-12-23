"use client"

import Link from "next/link"
import { ChevronRight, Pencil, Trash2 } from "lucide-react"

import type { OwnedVehicle, OwnedVehicleWithDocuments } from "@/lib/queries/owned-vehicles"
import { mostUrgent } from "@/lib/utils/car-documents"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { LicensePlate } from "@/components/brand/license-plate"
import { DocumentStatus } from "@/components/dashboard/document-status"

interface CarCardProps {
  vehicle: OwnedVehicleWithDocuments
  onEdit: (vehicle: OwnedVehicle) => void
  onDelete: (vehicle: OwnedVehicle) => void
}

/** A car in the household list, led by its plate. The whole row opens the car. */
export function CarCard({ vehicle, onEdit, onDelete }: CarCardProps) {
  const { dict } = useDict()
  const c = dict.common
  const urgent = mostUrgent(vehicle.documents)

  return (
    <li className="relative flex flex-wrap items-center gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
      <div className="sm:w-44">
        <LicensePlate plate={vehicle.licensePlate} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[20px] font-semibold">
          <Link
            href={`/dashboard/cars/${vehicle.id}`}
            className="inline-flex items-center gap-1 after:absolute after:inset-0 hover:underline"
          >
            {vehicle.make} {vehicle.model}
            <ChevronRight aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">{vehicle.year}</p>
        {urgent ? (
          <DocumentStatus document={urgent} showName />
        ) : (
          <p className="text-sm text-muted-foreground">{dict.dashboard.carDocs.noneSet}</p>
        )}
      </div>
      <div className="relative z-10 -ml-2 flex items-center gap-1 sm:ml-0">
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

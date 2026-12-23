"use client"

import { useState } from "react"
import { Car, Plus } from "lucide-react"

import type { OwnedVehicle, OwnedVehicleWithDocuments } from "@/lib/queries/owned-vehicles"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { CarCard } from "@/components/dashboard/car-card"
import { NewCarForm } from "@/components/dashboard/new-car-form"
import { EditCarDialog } from "@/components/dashboard/edit-car-dialog"
import { DeleteCarDialog } from "@/components/dashboard/delete-car-dialog"

interface MyCarsTabProps {
  vehicles: OwnedVehicleWithDocuments[]
}

export function MyCarsTab({ vehicles }: MyCarsTabProps) {
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<OwnedVehicle | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState<OwnedVehicle | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { dict } = useDict()
  const m = dict.dashboard.myCars

  function handleEdit(vehicle: OwnedVehicle) {
    setEditing(vehicle)
    setEditOpen(true)
  }

  function handleDelete(vehicle: OwnedVehicle) {
    setDeleting(vehicle)
    setDeleteOpen(true)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[25px] font-bold">{m.title}</h2>
          <p className="text-muted-foreground">{m.subtitle}</p>
        </div>
        {!showAdd && (
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" />
            {m.addCar}
          </Button>
        )}
      </div>

      {showAdd && (
        <NewCarForm
          onCreated={() => setShowAdd(false)}
          onCancel={() => setShowAdd(false)}
        />
      )}

      {vehicles.length === 0 && !showAdd ? (
        <div className="ruled-paper flex flex-col items-start rounded-[3px] border border-dashed px-6 py-12 sm:px-10">
          <Car className="mb-3 h-6 w-6 text-muted-foreground" />
          <h3 className="text-[25px] font-bold">{m.empty}</h3>
          <p className="mt-1 max-w-md text-muted-foreground">{m.emptyDesc}</p>
          <Button onClick={() => setShowAdd(true)} className="mt-5">
            {m.addCar}
          </Button>
        </div>
      ) : (
        <ul className="divide-y">
          {vehicles.map((vehicle) => (
            <CarCard
              key={vehicle.id}
              vehicle={vehicle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      <EditCarDialog vehicle={editing} open={editOpen} onOpenChange={setEditOpen} />
      <DeleteCarDialog vehicle={deleting} open={deleteOpen} onOpenChange={setDeleteOpen} />
    </div>
  )
}

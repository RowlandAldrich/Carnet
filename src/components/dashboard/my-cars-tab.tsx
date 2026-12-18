"use client"

import { useState } from "react"
import { Car, Plus } from "lucide-react"

import type { OwnedVehicle } from "@/lib/queries/owned-vehicles"
import { Button } from "@/components/ui/button"
import { CarCard } from "@/components/dashboard/car-card"
import { NewCarForm } from "@/components/dashboard/new-car-form"
import { EditCarDialog } from "@/components/dashboard/edit-car-dialog"
import { DeleteCarDialog } from "@/components/dashboard/delete-car-dialog"

interface MyCarsTabProps {
  vehicles: OwnedVehicle[]
}

export function MyCarsTab({ vehicles }: MyCarsTabProps) {
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<OwnedVehicle | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState<OwnedVehicle | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">My cars</h2>
          <p className="text-sm text-muted-foreground">
            Your household vehicles.
          </p>
        </div>
        {!showAdd && (
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4" />
            Add a car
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
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Car className="h-6 w-6" />
          </span>
          <h3 className="text-lg font-medium">No cars yet</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Add your household vehicles to keep them in one place.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="mt-4 text-sm font-medium text-primary hover:underline"
          >
            Add a car
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <CarCard
              key={vehicle.id}
              vehicle={vehicle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <EditCarDialog
        vehicle={editing}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteCarDialog
        vehicle={deleting}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  )
}

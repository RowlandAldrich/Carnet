"use client"

import { useState } from "react"
import { Copy, ExternalLink, Pencil, Plus } from "lucide-react"
import { toast } from "sonner"

import type { CarDocumentType, OwnedVehicleWithDocuments } from "@/lib/queries/owned-vehicles"
import { CAR_DOCUMENT_TYPES, OFFICIAL_LINKS, formatDateOnly } from "@/lib/utils/car-documents"
import { useDict } from "@/i18n/context"
import { Button } from "@/components/ui/button"
import { DocumentStatus } from "@/components/dashboard/document-status"
import { EditCarDocumentDialog } from "@/components/dashboard/edit-car-document-dialog"

export function CopyPlateButton({ plate }: { plate: string }) {
  const { dict } = useDict()
  const d = dict.dashboard.carDocs

  async function handleCopy() {
    try {
      // Official forms want the plate without spaces or dashes.
      await navigator.clipboard.writeText(plate.replace(/[\s-]/g, ""))
      toast.success(d.plateCopied)
    } catch {
      toast.error(d.copyFailed)
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy}>
      <Copy />
      {d.copyPlate}
    </Button>
  )
}

/** The car's official papers as ruled lines, one per type. */
export function CarDocuments({ vehicle }: { vehicle: OwnedVehicleWithDocuments }) {
  const { dict, locale } = useDict()
  const d = dict.dashboard.carDocs
  const [editing, setEditing] = useState<CarDocumentType>("RCA")
  const [editOpen, setEditOpen] = useState(false)

  function handleEdit(type: CarDocumentType) {
    setEditing(type)
    setEditOpen(true)
  }

  return (
    <>
      <ul className="divide-y">
        {CAR_DOCUMENT_TYPES.map((type) => {
          const doc = vehicle.documents.find((item) => item.type === type)
          const details = doc && [doc.provider, doc.reference].filter(Boolean).join(" · ")
          return (
            <li
              key={type}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1 basis-60">
                <h3 className="text-[20px] font-semibold">{d.types[type].name}</h3>
                {doc ? (
                  <>
                    <p className="flex flex-wrap items-center gap-x-3 tabular-nums">
                      {formatDateOnly(doc.expiresAt, locale)}
                      <DocumentStatus document={doc} />
                    </p>
                    {details && (
                      <p className="text-sm break-words text-muted-foreground">{details}</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">{d.notSet}</p>
                )}
              </div>
              <div className="-ml-2 flex flex-wrap items-center gap-1 sm:ml-0">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(type)}>
                  {doc ? <Pencil /> : <Plus />}
                  {doc ? dict.common.edit : d.add}
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <a href={OFFICIAL_LINKS[type]} target="_blank" rel="noopener noreferrer">
                    <ExternalLink />
                    {type === "ROAD_TAX" ? d.pay : d.check}
                  </a>
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <EditCarDocumentDialog
        vehicleId={vehicle.id}
        type={editing}
        document={vehicle.documents.find((item) => item.type === editing) ?? null}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  )
}

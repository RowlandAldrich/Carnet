import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft } from "lucide-react"

import { requireUser } from "@/lib/auth-utils"
import { getOwnedVehicle } from "@/lib/queries/owned-vehicles"
import { getServiceHistoryByPlate } from "@/lib/queries/vehicles"
import { getServerDict } from "@/i18n/server"
import { LicensePlate } from "@/components/brand/license-plate"
import { CarDocuments, CopyPlateButton } from "@/components/dashboard/car-documents"
import { PushToggle } from "@/components/dashboard/push-toggle"
import { ServiceTimeline } from "@/components/dashboard/service-timeline"

export const metadata: Metadata = {
  title: "Car - Carnet",
}

const sheetClass = "space-y-5 rounded-[3px] border bg-card p-4 sm:p-6"

export default async function CarPage({ params }: { params: Promise<{ id: string }> }) {
  const [user, { dict }, { id }] = await Promise.all([requireUser(), getServerDict(), params])
  const vehicle = await getOwnedVehicle(id, user.id)
  if (!vehicle) notFound()

  const records = await getServiceHistoryByPlate(vehicle.licensePlate, user.id)
  const d = dict.dashboard.carDocs

  return (
    <>
      <div className="space-y-4">
        <Link
          href="/dashboard?tab=mycars"
          className="-ml-1 inline-flex items-center gap-1 py-1 text-sm text-primary hover:underline"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          {dict.dashboard.myCars.title}
        </Link>
        <h1 className="text-[31px] font-bold sm:text-[39px]">
          {vehicle.make} {vehicle.model}{" "}
          <span className="font-medium text-muted-foreground">{vehicle.year}</span>
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <LicensePlate plate={vehicle.licensePlate} />
          <CopyPlateButton plate={vehicle.licensePlate} />
        </div>
      </div>

      <section className={sheetClass}>
        <h2 className="text-[25px] font-bold">{d.title}</h2>
        <PushToggle publicKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} />
        <CarDocuments vehicle={vehicle} />
      </section>

      <section className={sheetClass}>
        <h2 className="text-[25px] font-bold">{d.historyTitle}</h2>
        {records.length > 0 ? (
          <ServiceTimeline records={records} />
        ) : (
          <p className="text-muted-foreground">{d.historyEmpty}</p>
        )}
      </section>
    </>
  )
}

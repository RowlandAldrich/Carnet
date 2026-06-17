import { Prisma } from "@prisma/client"
import { db } from "@/lib/db"

export type RecordsSortBy = "serviceDate" | "clientName" | "licensePlate"
export type SortOrder = "asc" | "desc"

export interface RecordsFilter {
  search?: string
  make?: string
  dateFrom?: string
  dateTo?: string
  sortBy?: RecordsSortBy
  sortOrder?: SortOrder
}

export type ServiceRecordWithVehicle = Prisma.ServiceRecordGetPayload<{
  include: { vehicle: true }
}>

function buildOrderBy(
  sortBy: RecordsSortBy,
  order: SortOrder
): Prisma.ServiceRecordOrderByWithRelationInput {
  switch (sortBy) {
    case "clientName":
      return { clientName: order }
    case "licensePlate":
      return { vehicle: { licensePlate: order } }
    case "serviceDate":
    default:
      return { serviceDate: order }
  }
}

/** Fetches a user's service records with optional search, filtering, and sorting. */
export async function getServiceRecords(
  userId: string,
  filter: RecordsFilter = {}
): Promise<ServiceRecordWithVehicle[]> {
  const { search, make, dateFrom, dateTo } = filter
  const sortBy: RecordsSortBy = filter.sortBy ?? "serviceDate"
  const sortOrder: SortOrder = filter.sortOrder ?? "desc"

  const where: Prisma.ServiceRecordWhereInput = { userId }

  if (search) {
    where.OR = [
      { clientName: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { vehicle: { make: { contains: search, mode: "insensitive" } } },
      { vehicle: { model: { contains: search, mode: "insensitive" } } },
      { vehicle: { licensePlate: { contains: search, mode: "insensitive" } } },
    ]
  }

  if (make) {
    where.vehicle = { make }
  }

  if (dateFrom || dateTo) {
    const serviceDate: Prisma.DateTimeFilter = {}
    if (dateFrom) {
      serviceDate.gte = new Date(`${dateFrom}T00:00:00`)
    }
    if (dateTo) {
      serviceDate.lte = new Date(`${dateTo}T23:59:59.999`)
    }
    where.serviceDate = serviceDate
  }

  return db.serviceRecord.findMany({
    where,
    include: { vehicle: true },
    orderBy: buildOrderBy(sortBy, sortOrder),
  })
}

export interface RecordsSummary {
  totalRecords: number
  totalVehicles: number
  totalClients: number
}

/** Computes high-level counts for the dashboard summary cards. */
export async function getRecordsSummary(
  userId: string
): Promise<RecordsSummary> {
  const [totalRecords, totalVehicles, distinctClients] = await Promise.all([
    db.serviceRecord.count({ where: { userId } }),
    db.vehicle.count({ where: { userId } }),
    db.serviceRecord.findMany({
      where: { userId },
      select: { clientName: true },
      distinct: ["clientName"],
    }),
  ])

  return {
    totalRecords,
    totalVehicles,
    totalClients: distinctClients.length,
  }
}

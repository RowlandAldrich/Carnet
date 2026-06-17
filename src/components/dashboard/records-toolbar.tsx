"use client"

import { useCallback, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL_MAKES = "all"

const sortOptions = [
  { value: "serviceDate.desc", label: "Newest first" },
  { value: "serviceDate.asc", label: "Oldest first" },
  { value: "clientName.asc", label: "Client (A-Z)" },
  { value: "licensePlate.asc", label: "Plate (A-Z)" },
]

interface RecordsToolbarProps {
  makes: string[]
}

export function RecordsToolbar({ makes }: RecordsToolbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const searchParam = searchParams.get("search")
  const [searchValue, setSearchValue] = useState(searchParam ?? "")
  const [prevSearchParam, setPrevSearchParam] = useState(searchParam)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync the input when the URL's search param changes externally (browser
  // back/forward or Clear filters). Adjusting state during render avoids the
  // cascading re-render of doing this in an effect.
  if (searchParam !== prevSearchParam) {
    setPrevSearchParam(searchParam)
    setSearchValue(searchParam ?? "")
  }

  const updateParam = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key)
        } else {
          params.set(key, value)
        }
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [pathname, router, searchParams]
  )

  function handleSearchChange(value: string) {
    setSearchValue(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      updateParam({ search: value || null })
    }, 300)
  }

  const currentMake = searchParams.get("make") ?? ALL_MAKES
  const currentSort = `${searchParams.get("sortBy") ?? "serviceDate"}.${
    searchParams.get("sortOrder") ?? "desc"
  }`
  const dateFrom = searchParams.get("dateFrom") ?? ""
  const dateTo = searchParams.get("dateTo") ?? ""

  const hasActiveFilters =
    !!searchParams.get("search") ||
    !!searchParams.get("make") ||
    !!searchParams.get("dateFrom") ||
    !!searchParams.get("dateTo")

  function clearFilters() {
    setSearchValue("")
    router.replace(pathname, { scroll: false })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchValue}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search make, model, plate, client, or work..."
            className="pl-9"
          />
        </div>
        <Select
          value={currentMake}
          onValueChange={(value) =>
            updateParam({ make: value === ALL_MAKES ? null : value })
          }
        >
          <SelectTrigger className="sm:w-44">
            <SelectValue placeholder="All makes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_MAKES}>All makes</SelectItem>
            {makes.map((make) => (
              <SelectItem key={make} value={make}>
                {make}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={currentSort}
          onValueChange={(value) => {
            const [sortBy, sortOrder] = value.split(".")
            updateParam({ sortBy, sortOrder })
          }}
        >
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="grid gap-1.5">
          <Label htmlFor="dateFrom" className="text-xs text-muted-foreground">
            From
          </Label>
          <Input
            id="dateFrom"
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(event) =>
              updateParam({ dateFrom: event.target.value || null })
            }
            className="sm:w-44"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="dateTo" className="text-xs text-muted-foreground">
            To
          </Label>
          <Input
            id="dateTo"
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(event) =>
              updateParam({ dateTo: event.target.value || null })
            }
            className="sm:w-44"
          />
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="self-start sm:self-auto"
          >
            <X className="h-4 w-4" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}

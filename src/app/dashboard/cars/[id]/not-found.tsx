import Link from "next/link"

import { getServerDict } from "@/i18n/server"
import { Button } from "@/components/ui/button"

export default async function CarNotFound() {
  const { dict } = await getServerDict()
  const d = dict.dashboard.carDocs

  return (
    <div className="space-y-4">
      <h1 className="text-[31px] font-bold">{d.notFound}</h1>
      <Button asChild>
        <Link href="/dashboard?tab=mycars">{d.backToCars}</Link>
      </Button>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { Bell, BellOff, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { deletePushSubscription, savePushSubscription } from "@/lib/actions/push"
import { useDict } from "@/i18n/context"
import { useInstallMethod } from "@/components/install-provider"
import { Button } from "@/components/ui/button"

type PushState = "loading" | "unsupported" | "blocked" | "off" | "on"

function isPushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window
}

async function getSubscription() {
  if (!isPushSupported()) return null
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

/** Ends reminders on this device. Never throws: signing out must not depend on it. */
export async function stopPush(): Promise<void> {
  try {
    const subscription = await getSubscription()
    if (!subscription) return
    await Promise.all([deletePushSubscription(subscription.endpoint), subscription.unsubscribe()])
  } catch (error) {
    console.error("[push] unsubscribing failed", error)
  }
}

/** Keeps the saved subscription in step with the account and language. */
export function PushSync() {
  const { locale } = useDict()
  useEffect(() => {
    getSubscription()
      .then((subscription) => subscription && savePushSubscription(subscription.toJSON()))
      .catch((error) => console.error("[push] sync failed", error))
  }, [locale])
  return null
}

/** Turns expiry reminders on or off for this device. */
export function PushToggle({ publicKey }: { publicKey: string | undefined }) {
  const { dict } = useDict()
  const p = dict.dashboard.carDocs.push
  const installMethod = useInstallMethod()
  const [state, setState] = useState<PushState>("loading")
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    let active = true
    async function detect(): Promise<PushState> {
      // Without a service worker (development) there is nothing to subscribe.
      if (!publicKey || !isPushSupported()) return "unsupported"
      if (process.env.NODE_ENV !== "production") return "unsupported"
      if (Notification.permission === "denied") return "blocked"
      return (await getSubscription()) ? "on" : "off"
    }
    detect()
      .catch((): PushState => "unsupported")
      .then((next) => active && setState(next))
    return () => {
      active = false
    }
  }, [publicKey])

  async function turnOn() {
    setIsPending(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission !== "granted") {
        setState(permission === "denied" ? "blocked" : "off")
        return
      }
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: publicKey,
      })
      const { success } = await savePushSubscription(subscription.toJSON())
      if (!success) {
        await subscription.unsubscribe()
        throw new Error("Subscription was not saved")
      }
      setState("on")
      toast.success(p.enabled)
    } catch (error) {
      console.error("[push] subscribing failed", error)
      toast.error(p.failed)
    } finally {
      setIsPending(false)
    }
  }

  async function turnOff() {
    setIsPending(true)
    await stopPush()
    setState("off")
    setIsPending(false)
  }

  if (state === "loading") return null
  // Safari on iPhone offers push only to the installed app.
  if (state === "unsupported") {
    return installMethod === "ios" ? (
      <p className="text-sm text-muted-foreground">{p.iosInstall}</p>
    ) : null
  }
  if (state === "blocked") return <p className="text-sm text-muted-foreground">{p.blocked}</p>

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{state === "on" ? p.onNote : p.offNote}</p>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={state === "on" ? turnOff : turnOn}
      >
        {isPending ? <Loader2 className="animate-spin" /> : state === "on" ? <BellOff /> : <Bell />}
        {state === "on" ? p.turnOff : p.turnOn}
      </Button>
    </div>
  )
}

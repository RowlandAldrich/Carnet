"use client"

import { useEffect, useSyncExternalStore } from "react"

/** Chromium-only event, not part of the TypeScript DOM types. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>
}

/** How this browser can install the app; null when it cannot or already has. */
export type InstallMethod = "prompt" | "ios" | null

let installEvent: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

function setInstallEvent(event: BeforeInstallPromptEvent | null) {
  installEvent = event
  listeners.forEach((listener) => listener())
}

// Listen from module load: the event fires once and may come before React mounts.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault()
    setInstallEvent(event as BeforeInstallPromptEvent)
  })
  window.addEventListener("appinstalled", () => setInstallEvent(null))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getMethod(): InstallMethod {
  if (window.matchMedia("(display-mode: standalone)").matches) return null
  if (installEvent) return "prompt"
  // iPadOS reports itself as a Mac, but no Mac has a touch screen.
  const isIos =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1)
  return isIos ? "ios" : null
}

export function useInstallMethod(): InstallMethod {
  return useSyncExternalStore(subscribe, getMethod, () => null)
}

/** Opens the browser's own install dialog. Each event can be used only once. */
export async function promptInstall(): Promise<void> {
  const event = installEvent
  if (!event) return
  setInstallEvent(null)
  await event.prompt()
}

/** Registers the service worker behind the offline page. Production only. */
export function InstallProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("[pwa] service worker registration failed", error))
  }, [])

  return children
}

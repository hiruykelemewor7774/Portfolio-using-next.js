"use client"

import { useEffect, useRef, useState } from "react"
import { Bell, Mail, X } from "lucide-react"
import type { ContactSubmission } from "@/lib/db/schema"
import {
  getReadAdminMessageIds,
  markAdminMessageRead,
  subscribeToAdminMessageReadChanges,
} from "@/lib/admin-message-read-state"

function playNotificationSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.25)
  } catch {
    // Browser may block autoplay before the first user interaction
  }
}

export function AdminNotifications({ messages }: { messages: ContactSubmission[] }) {
  const [open, setOpen] = useState(false)
  const [readIds, setReadIds] = useState<number[]>([])
  const [hasLoadedReadIds, setHasLoadedReadIds] = useState(false)
  const prevUnreadCountRef = useRef<number | null>(null)

  const unreadMessages = messages.filter((message) => !readIds.includes(message.id))
  const unreadCount = unreadMessages.length

  useEffect(() => {
    const updateReadIds = () => {
      setReadIds(getReadAdminMessageIds())
      setHasLoadedReadIds(true)
    }
    updateReadIds()
    return subscribeToAdminMessageReadChanges(updateReadIds)
  }, [])

  useEffect(() => {
    if (!hasLoadedReadIds) return
    if (
      prevUnreadCountRef.current !== null &&
      unreadCount > prevUnreadCountRef.current
    ) {
      playNotificationSound()
    }
    prevUnreadCountRef.current = unreadCount
  }, [hasLoadedReadIds, unreadCount])

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications, ${unreadCount} unread contact ${unreadCount === 1 ? "message" : "messages"}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="relative grid size-10 place-items-center rounded-lg border bg-background transition-colors hover:bg-muted"
      >
        <Bell className="size-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-none text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifications"
          className="fixed inset-x-3 z-50 max-h-[min(75dvh,32rem)] overflow-y-auto rounded-xl border bg-background p-3 shadow-xl sm:absolute sm:inset-x-auto sm: sm: mt-3 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-slate-700/70 bg-[#0e1620] shadow-2xl overflow-hidden z-50 sm:mt-2 sm:w-96 sm:max-w-[calc(100vw-2rem)] pb-6 scroll-pb-6 fixed z-50 w-[min(25rem,calc(100vw-2rem))] max-h-[calc(100vh-5.5rem)] flex flex-col rounded-2xl border border-slate-700/80 bg-[#0d1520]/95 backdrop-blur-md shadow-2xl overflow-hidden fixed left-1/2 top-20 -translate-x-1/2 z-50 w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100vh-6.5rem)] flex flex-col rounded-2xl border border-slate-700/80 bg-[#0d1520]/95 backdrop-blur-md shadow-2xl overflow-hidden"
        >
          <div className="mb-2 flex items-center justify-between gap-3 px-1 flex-wrap min-w-0">
            <div>
              <h2 className="text-sm font-semibold">Notifications</h2>
              <p className="text-xs text-muted-foreground">
                {unreadCount} unread · {messages.length} total
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
              className="grid size-8 place-items-center rounded-md hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          </div>
          {unreadMessages.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              {messages.length === 0 ? "No contact messages yet." : "No unread notifications."}
            </p>
          ) : (
            <ul className="grid gap-2">
              {unreadMessages.map((message) => (
                <li key={message.id} className="rounded-lg border">
                  <a
                    href={`/admin?section=messages&message=${message.id}`}
                    onClick={() => {
                      markAdminMessageRead(message.id)
                      setReadIds(getReadAdminMessageIds())
                      setOpen(false)
                    }}
                    className="block rounded-lg p-3 text-left transition-colors hover:bg-muted/60"
                  >
                    <span className="flex items-start gap-2">
                      <Mail
                        className="mt-0.5 size-4 shrink-0 text-red-600"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2 flex-wrap min-w-0">
                          <span className="block break-words line-clamp-2 text-sm font-medium">{message.name}</span>
                          <span className="size-2 shrink-0 rounded-full bg-red-600" aria-label="Unread" />
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {new Intl.DateTimeFormat(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(message.createdAt)}
                        </span>
                        <span className="mt-1 block line-clamp-2 text-xs text-muted-foreground">
                          {message.message}
                        </span>
                        <span className="mt-2 block text-xs font-medium underline underline-offset-4">
                          View message
                        </span>
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a
            href="/admin?section=messages"
            onClick={() => setOpen(false)}
            className="mt-3 block rounded-lg px-3 py-2 text-center text-sm font-medium underline underline-offset-4 hover:bg-muted"
          >
            View all messages
          </a>
        </section>
      )}
    </div>
  )
}

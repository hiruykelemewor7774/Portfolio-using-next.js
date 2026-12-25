"use client"

import { useState } from "react"
import { authClient } from "@/lib/auth-client"

export function SignOutButton() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function signOut() {
    setPending(true)
    setError("")

    try {
      const result = await authClient.signOut()
      if (result.error) {
        setError("Unable to sign out. Please try again.")
        return
      }

      window.location.assign("/sign-in")
    } catch {
      setError("Sign-out is unavailable. Check your connection and try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="inline-flex h-9 w-fit items-center justify-center whitespace-nowrap rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-60 sm:h-10 sm:px-3.5 sm:py-2 sm:text-sm"
      >
        {pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  )
}

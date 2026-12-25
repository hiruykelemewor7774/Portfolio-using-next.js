"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

function applyAdminTheme(isDark: boolean) {
  const root = document.documentElement
  root.classList.toggle("dark", isDark)
  root.setAttribute("data-theme", isDark ? "dark" : "light")

  const workspace = document.querySelector(".admin-workspace")
  if (workspace) {
    workspace.classList.toggle("dark", isDark)
    workspace.classList.toggle("dark-mode", isDark)
    workspace.classList.toggle("light-mode", !isDark)
  }
}

export function AdminThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem("admin-theme")
    const isDark = saved === "dark"
    setDark(isDark)
    applyAdminTheme(isDark)
  }, [])

  function toggleTheme() {
    const next = !dark
    setDark(next)
    window.localStorage.setItem("admin-theme", next ? "dark" : "light")
    applyAdminTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground transition-colors hover:bg-muted sm:h-10 sm:w-10"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}
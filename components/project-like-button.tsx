"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"

const STORAGE_KEY = "portfolio_liked_projects_v1"

function readLikedIds(): number[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === "number") : []
  } catch {
    return []
  }
}

export function ProjectLikeButton({
  projectId,
  initialLikes = 0,
}: {
  projectId?: number
  initialLikes?: number
}) {
  const [likes, setLikes] = useState(initialLikes)
  const [liked, setLiked] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!projectId) return
    setLiked(readLikedIds().includes(projectId))
  }, [projectId])

  async function handleLike(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!projectId || liked || pending) return

    setPending(true)
    setLiked(true)
    setLikes((prev) => prev + 1)

    try {
      const res = await fetch(`/api/projects/${projectId}/like`, { method: "POST" })
      if (res.ok) {
        const data = await res.json()
        if (typeof data.likes === "number") setLikes(data.likes)
        const nextIds = Array.from(new Set([...readLikedIds(), projectId]))
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds))
      } else {
        setLiked(false)
        setLikes((prev) => Math.max(0, prev - 1))
      }
    } catch {
      setLiked(false)
      setLikes((prev) => Math.max(0, prev - 1))
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={!projectId || liked || pending}
      aria-pressed={liked}
      aria-label={liked ? "Liked project" : "Like project"}
      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-xs font-medium text-white transition hover:border-emerald-400/50 disabled:opacity-80"
    >
      <Heart className={liked ? "size-3.5 fill-rose-500 text-rose-500" : "size-3.5"} />
      <span>{likes}</span>
    </button>
  )
}

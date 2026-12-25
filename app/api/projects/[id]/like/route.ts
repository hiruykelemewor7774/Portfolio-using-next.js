import { NextResponse } from "next/server"
import { eq, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { projects } from "@/lib/db/schema"

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid project id" }, { status: 400 })
  }

  const [updated] = await db
    .update(projects)
    .set({ likes: sql`${projects.likes} + 1` })
    .where(eq(projects.id, id))
    .returning({ id: projects.id, likes: projects.likes })

  if (!updated) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  return NextResponse.json(updated)
}

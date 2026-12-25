import { NextResponse } from "next/server"
import { listSiteSettings } from "@/app/actions/content"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const settings = await listSiteSettings()
    const rawUrl = settings?.resumeUrl?.trim() || "/cv.pdf"
    const origin = new URL(request.url).origin

    const targetUrl =
      rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
        ? rawUrl
        : new URL(rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`, origin).toString()

    const upstream = await fetch(targetUrl, { cache: "no-store" })
    if (!upstream.ok) {
      return NextResponse.json({ error: "CV unavailable" }, { status: 404 })
    }

    const bytes = await upstream.arrayBuffer()
    const contentType = upstream.headers.get("content-type") || "application/pdf"
    const filename =
      targetUrl.split("/").pop()?.split("?")[0] || "Alemu-Kelemework-CV.pdf"

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    })
  } catch {
    return NextResponse.json({ error: "Failed to download CV" }, { status: 500 })
  }
}

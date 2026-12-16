import { NextResponse } from "next/server"
import { submitContact } from "@/app/actions/contact"

export async function POST(request: Request) {
  let input: unknown

  try {
    input = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid contact submission." },
      { status: 400 },
    )
  }

  try {
    const result = await submitContact(input)
    return NextResponse.json(result, {
      status: result.success || result.stored || result.sent ? 200 : 400,
    })
  } catch (error) {
    console.error("Contact submission failed:", error)
    return NextResponse.json(
      {
        success: false,
        error: "The contact service could not process your message.",
      },
      { status: 500 },
    )
  }
}

"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { contactSubmissions } from "@/lib/db/schema"
import nodemailer from "nodemailer"
import { Resend } from "resend"
import { z } from "zod"

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  message: z.string().trim().min(10, "Please write at least 10 characters.").max(5000),
})

export async function submitContact(input: unknown) {
  const result = contactSchema.safeParse(input)

  if (!result.success) {
    return {
      success: false as const,
      stored: false as const,
      sent: false as const,
      error: "Please check your details and try again.",
    }
  }

  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.CONTACT_EMAIL?.trim() || "alemukelemework363@gmail.com"
  const sender = process.env.CONTACT_FROM_EMAIL?.trim()
  const gmailUser = process.env.GMAIL_SMTP_USER?.trim()
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "")
  const hasPartialGmailConfig = Boolean(gmailUser) !== Boolean(gmailAppPassword)
  const canUseGmail = Boolean(gmailUser && gmailAppPassword)
  const emailText = [
    "New portfolio contact submission",
    "",
    `Name: ${result.data.name}`,
    `Email: ${result.data.email}`,
    "",
    "Message:",
    result.data.message,
  ].join("\n")

  if (!recipient) {
    return {
      success: false as const,
      stored: false as const,
      sent: false as const,
      error: "Contact email is not configured.",
    }
  }

  let stored = false
  try {
    await db.insert(contactSubmissions).values(result.data)
    stored = true
  } catch (error) {
    console.error("Contact message could not be saved to the database:", error)
  }
  if (stored) {
    try {
      revalidatePath("/admin")
    } catch (error) {
      console.error("Could not refresh the admin contact submissions:", error)
    }
  }

  try {
    if (hasPartialGmailConfig) {
      return {
        success: false as const,
        stored,
        sent: false as const,
        fallback: true as const,
        error: "Gmail SMTP setup is incomplete, so your message could not be emailed.",
      }
    }

    if (canUseGmail) {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: gmailUser, pass: gmailAppPassword },
      })

      await transporter.sendMail({
        from: gmailUser,
        to: recipient,
        replyTo: result.data.email,
        subject: "New portfolio contact submission",
        text: emailText,
      })
    } else if (apiKey && sender && sender.toLowerCase() !== "onboarding@resend.dev") {
      const resend = new Resend(apiKey)
      const { error } = await resend.emails.send({
        from: sender,
        to: recipient,
        replyTo: result.data.email,
        subject: "New portfolio contact submission",
        text: emailText,
      })

      if (error) throw error
    } else {
      return {
        success: false as const,
        stored,
        sent: false as const,
        fallback: true as const,
        error: "Automatic email delivery is unavailable. Open your email app to send this message.",
      }
    }
  } catch (error) {
    console.error("Contact email delivery failed:", error)
    return {
      success: false as const,
      stored,
      sent: false as const,
      fallback: true as const,
      error: "Automatic email delivery is unavailable. Open your email app to send this message.",
    }
  }

  return {
    success: true as const,
    stored,
    sent: true as const,
    warning: stored
      ? undefined
      : "Your message was emailed, but could not be saved to the portfolio records.",
  }
}

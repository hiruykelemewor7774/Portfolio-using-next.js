import "dotenv/config"
import { config } from "dotenv"
import { db } from "../lib/db"
import {
  certifications,
  education,
  experiences,
  journalEntries,
  portfolioProfile,
  projects,
  services,
  siteSettings,
  skills,
  socialAccounts,
} from "../lib/db/schema"
import {
  certificates as seedCertificates,
  defaultServices as seedServices,
  educationEntries as seedEducation,
  experiences as seedExperiences,
  journalEntries as seedJournal,
  portfolioProfile as seedProfile,
  portfolioSettings as seedSettings,
  projects as seedProjects,
  skills as seedSkills,
  socialAccounts as seedSocials,
} from "../lib/content"

config({ path: ".env.local" })

async function seed() {
  const existingProjects = await db.select().from(projects)
  if (existingProjects.length === 0 && seedProjects.length > 0) {
    await db.insert(projects).values(
      seedProjects.map((item, index) => ({
        title: item.title,
        description: item.summary ?? item.description ?? "",
        tech: Array.isArray(item.stack) ? item.stack.join(", ") : String(item.tech ?? ""),
        link: item.liveUrl ?? item.repoUrl ?? item.link ?? null,
        cover: item.image ?? item.cover ?? null,
        featured: Boolean(item.featured ?? index < 3),
        sortOrder: index,
      }))
    )
  }

  const existingSkills = await db.select().from(skills)
  if (existingSkills.length === 0 && seedSkills.length > 0) {
    await db.insert(skills).values(
      seedSkills.map((item, index) => ({
        name: typeof item === "string" ? item : item.name,
        category: typeof item === "string" ? "General" : item.category ?? "General",
        level: typeof item === "string" ? 80 : item.level ?? 80,
        sortOrder: index,
      }))
    )
  }

  const existingExperiences = await db.select().from(experiences)
  if (existingExperiences.length === 0 && seedExperiences.length > 0) {
    await db.insert(experiences).values(
      seedExperiences.map((item, index) => ({
        role: item.role ?? item.title ?? "",
        company: item.company ?? "",
        period: item.period ?? "",
        description: item.description ?? item.summary ?? "",
        sortOrder: index,
      }))
    )
  }

  const existingEducation = await db.select().from(education)
  if (existingEducation.length === 0 && seedEducation.length > 0) {
    await db.insert(education).values(
      seedEducation.map((item, index) => ({
        degree: item.degree ?? item.title ?? "",
        institution: item.institution ?? item.school ?? "",
        period: item.period ?? "",
        description: item.description ?? "",
        sortOrder: index,
      }))
    )
  }

  const existingCerts = await db.select().from(certifications)
  if (existingCerts.length === 0 && seedCertificates.length > 0) {
    await db.insert(certifications).values(
      seedCertificates.map((item, index) => ({
        title: item.title ?? item.name ?? "",
        issuer: item.issuer ?? "",
        year: String(item.year ?? item.date ?? ""),
        credentialUrl: item.credentialUrl ?? item.url ?? null,
        sortOrder: index,
      }))
    )
  }

  const existingProfile = await db.select().from(portfolioProfile)
  if (existingProfile.length === 0 && seedProfile) {
    await db.insert(portfolioProfile).values({
      fullName: seedProfile.fullName ?? seedProfile.name ?? "Alemu Kelemework",
      headline: seedProfile.headline ?? seedProfile.role ?? "",
      bio: seedProfile.bio ?? "",
      location: seedProfile.location ?? "",
      email: seedProfile.email ?? "",
      avatarUrl: seedProfile.avatarUrl ?? seedProfile.avatar ?? null,
      resumeUrl: seedProfile.resumeUrl ?? null,
    })
  }

  const existingServices = await db.select().from(services)
  if (existingServices.length === 0 && seedServices.length > 0) {
    await db.insert(services).values(
      seedServices.map((item, index) => ({
        title: typeof item === "string" ? item : item.title ?? item.name ?? "",
        description: typeof item === "string" ? item : item.description ?? "",
        sortOrder: index,
      }))
    )
  }

  const existingJournal = await db.select().from(journalEntries)
  if (existingJournal.length === 0 && seedJournal.length > 0) {
    await db.insert(journalEntries).values(
      seedJournal.map((item, index) => ({
        title: item.title ?? "",
        excerpt: item.excerpt ?? item.summary ?? "",
        content: item.content ?? item.body ?? "",
        publishedAt: new Date(),
        sortOrder: index,
      }))
    )
  }

  const existingSocials = await db.select().from(socialAccounts)
  if (existingSocials.length === 0 && seedSocials.length > 0) {
    await db.insert(socialAccounts).values(
      seedSocials.map((item, index) => ({
        platform: item.platform ?? item.name ?? "",
        url: item.url ?? "",
        handle: item.handle ?? "",
        sortOrder: index,
      }))
    )
  }

  const existingSettings = await db.select().from(siteSettings)
  if (existingSettings.length === 0 && seedSettings) {
    await db.insert(siteSettings).values({
      siteName: seedSettings.siteName ?? "alemu.dev",
      tagline: seedSettings.tagline ?? "",
      showAvailability: Boolean(seedSettings.showAvailability ?? true),
    })
  }

  console.log("Seed completed.")
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})

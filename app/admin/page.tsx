import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { listProjects } from "@/app/actions/projects"
import {
  listCertifications,
  listContactSubmissions,
  listEducation,
  listExperiences,
  listJournalEntries,
  listPortfolioProfile,
  listServices,
  listSiteSettings,
  listSkills,
  listSocialAccounts,
} from "@/app/actions/content"
import { AdminContentPages } from "@/components/admin-content-pages"
import { AdminNotifications } from "@/components/admin-notifications"
import { AdminProjects } from "@/components/admin-projects"
import { SignOutButton } from "@/components/sign-out-button"
import { AdminThemeToggle } from "@/components/admin-theme-toggle"
export const dynamic = "force-dynamic"


const nav = [
  { id: "dashboard", label: "Dashboard" },
  { id: "profile", label: "Profile" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "services", label: "Services" },
  { id: "journal", label: "Journal" },
  { id: "social-accounts", label: "Social accounts" },
  { id: "messages", label: "Messages" },
  { id: "settings", label: "Settings" },
  { id: "certificates", label: "Certificates" },
]

function AdminNav({ activeSection }: { activeSection: string }) {
  return (
    <nav className="grid gap-1" aria-label="Admin navigation">
      {nav.map((item) => (
        <a key={item.id} href={`/admin?section=${item.id}`} aria-current={activeSection === item.id ? "page" : undefined} className={`rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600 ${activeSection === item.id ? "bg-muted font-medium text-foreground" : "text-muted-foreground"}`}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; message?: string }>
}) {
  const { section, message } = await searchParams
  const selectedMessageId = message && /^\d+$/.test(message) ? Number(message) : undefined
  const activeSection = nav.find((item) => item.id === section)?.id ?? "dashboard"
  const session = await auth.api.getSession({ headers: await headers() })
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (!session?.user) redirect("/sign-in?reason=session")
  if (!adminEmail) redirect("/sign-in?reason=not-configured")
  if (session.user.email.toLowerCase() !== adminEmail) redirect("/sign-in?reason=not-admin")
  const [projects, skills, experiences, education, certifications, messages, profile, services, journal, socialAccounts, settings] = await Promise.all([
    listProjects(),
    listSkills(),
    listExperiences(),
    listEducation(),
    listCertifications(),
    listContactSubmissions(),
    listPortfolioProfile(),
    listServices(),
    listJournalEntries(),
    listSocialAccounts(),
    listSiteSettings(),
  ])

  return (
    <main className="admin-workspace min-h-screen overflow-x-hidden bg-muted/30">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto overscroll-contain border-r bg-background p-5 md:block">
          <a href="/" className="text-lg font-semibold tracking-tight">alemu<span className="text-lime-500">.</span>dev</a>
          <p className="mt-1 text-xs text-muted-foreground">Portfolio CMS</p>
          <div className="mt-10"><AdminNav activeSection={activeSection} /></div>
        </aside>
        <div className="min-w-0 flex-1 overflow-x-hidden px-4 py-5 pb-24 sm:px-8 sm:py-8 lg:px-10 md:h-screen md:overflow-y-auto md:overscroll-contain">
          <input id="mobile-admin-nav-toggle" type="checkbox" className="peer sr-only md:hidden" />

          <label
            htmlFor="mobile-admin-nav-toggle"
            className="fixed inset-0 z-40 hidden bg-black/40 peer-checked:block md:hidden"
            aria-label="Close admin navigation"
          />

          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] -translate-x-full overflow-y-auto border-r bg-background p-5 shadow-xl transition-transform duration-200 peer-checked:translate-x-0 md:hidden">
            <div className="flex items-center justify-between flex-wrap min-w-0">
              <div>
                <a href="/" className="text-lg font-semibold tracking-tight">alemu<span className="text-lime-500">.</span>dev</a>
                <p className="mt-0.5 text-xs text-muted-foreground">Portfolio CMS</p>
              </div>
              <label
                htmlFor="mobile-admin-nav-toggle"
                className="cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                Close
              </label>
            </div>
            <div className="mt-8"><AdminNav activeSection={activeSection} /></div>
          </aside>

          <div className="sticky top-0 z-30 -mx-4 mb-5 flex items-center justify-between gap-2 border-b bg-background/95 px-2.5 py-2.5 backdrop-blur md:static md:mx-0 md:mb-6 md:border-0 md:bg-transparent md:px-0 md:py-0 flex-wrap min-w-0">
            <div className="flex min-w-0 items-center gap-2 md:hidden">
              <label
                htmlFor="mobile-admin-nav-toggle"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border bg-background text-foreground hover:bg-muted"
                aria-label="Open admin navigation"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </label>
              <span className="truncate text-xs font-semibold capitalize tracking-wide text-foreground">{activeSection.replace(/-/g, " ")}</span>
            </div>
            <div className="ml-auto -mr-1.5 flex shrink-0 items-center gap-1.5 sm:mr-0 sm:gap-3 flex-wrap min-w-0">
              <span className="hidden max-w-48 truncate text-xs text-muted-foreground sm:inline">{session.user.email}</span>
              <AdminNotifications messages={messages} />
              <AdminThemeToggle />
              <SignOutButton />
            </div>
          </div>

          <header className="mb-6 sm:mb-8">
            <div className="min-w-0">
              <p className="hidden text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground md:block">Control room</p>
              <h1
                className="font-bold leading-tight tracking-tight text-foreground md:mt-2"
                style={{
                  fontSize: "clamp(1.35rem, 6vw, 2.25rem)",
                  textShadow: "0 3px 8px rgba(16, 185, 129, 0.25), 0 1px 2px rgba(0, 0, 0, 0.28)",
                  overflowWrap: "break-word",
                }}
              >
                Good morning, {session.user.name || "Alemu"}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">Manage the content that powers your public portfolio.</p>
            </div>
          </header>

          <section id="dashboard" hidden={activeSection !== "dashboard"} className={`${activeSection === "dashboard" ? "grid" : "hidden"} mb-6 scroll-mt-6 gap-3 sm:mb-8 sm:grid-cols-2 xl:grid-cols-4`} aria-label="Portfolio overview">
            <a href="/admin?section=projects" className="admin-summary-card rounded-xl border bg-background p-4 text-foreground transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600">
              <p className="text-xs text-muted-foreground">Published projects</p>
              <p className="mt-2 text-2xl font-semibold">{projects.length}</p>
              <span className="mt-2 block text-xs text-muted-foreground">Manage projects</span>
            </a>
            <a href="/admin?section=profile" className="admin-summary-card rounded-xl border bg-background p-4 text-foreground transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600">
              <p className="text-xs text-muted-foreground">Editing mode</p>
              <p className="mt-2 text-2xl font-semibold">Live</p>
              <span className="mt-2 block text-xs text-muted-foreground">Edit portfolio content</span>
            </a>
            <a href="/" target="_blank" rel="noreferrer" className="admin-summary-card rounded-xl border bg-background p-4 text-foreground transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600">
              <p className="text-xs text-muted-foreground">Public site</p>
              <p className="mt-2 text-base font-semibold underline underline-offset-4">View portfolio</p>
              <span className="mt-2 block text-xs text-muted-foreground">Opens in a new tab</span>
            </a>
            <a href="/admin?section=messages" className="admin-summary-card rounded-xl border bg-background p-4 text-foreground transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-600">
              <p className="text-xs text-muted-foreground">Recent messages</p>
              <p className="mt-2 text-2xl font-semibold">{messages.length}</p>
              <span className="mt-2 block truncate text-xs text-muted-foreground">
                {messages[0] ? `${messages[0].name}: ${messages[0].message}` : "No messages yet"}
              </span>
            </a>
          </section>

          <section id="projects" hidden={!(["projects", "skills", "experience", "education", "certificates", "messages"].includes(activeSection))} className="scroll-mt-6">
            <div className="mb-4"><p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Content</p><h2 className="mt-1 text-xl font-semibold sm:text-2xl">Portfolio manager</h2><p className="mt-1 text-sm text-muted-foreground">Update projects, skills, experience, education, and certifications. Changes appear on the public site.</p></div>
            <AdminProjects
              activeSection={activeSection}
              initialProjects={projects}
              initialSkills={skills}
              initialExperiences={experiences}
              initialEducation={education}
              initialCertifications={certifications}
              initialMessages={messages}
              selectedMessageId={selectedMessageId}
            />
          </section>
          <AdminContentPages
            activeSection={activeSection}
            initialProfile={profile}
            initialSettings={settings}
            initialServices={services}
            initialJournal={journal}
            initialSocialAccounts={socialAccounts}
          />
        </div>
      </div>
    </main>
  )
}

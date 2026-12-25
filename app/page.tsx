"use client";
import { ProjectLikeButton } from "@/components/project-like-button";

import { useEffect, useState } from "react";
import { useRef } from "react";
import { useRouter } from "next/navigation";

import {
  certificates as fallbackCertificates,
  defaultServices,
  educationEntries as fallbackEducationEntries,
  experiences as fallbackExperiences,
  journalEntries as fallbackJournalEntries,
  portfolioProfile as fallbackProfile,
  portfolioSettings as fallbackSettings,
  process as portfolioProcess,
  projects as portfolioProjects,
  roles as portfolioRoles,
  skills as portfolioSkills,
  socialAccounts as fallbackSocialAccounts,
} from "@/lib/content";
import { getProjectCategoryLabel } from './lib/project-category';
import { subscribeToPortfolioContentChanges } from "@/lib/content-events";
import { SkillIcon } from "@/components/skill-icon";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Computer,
  Code2,
  Database,
  GraduationCap,
  Globe2,
  HardHat,
  Layers3,
  Mail,
  MapPin,
  Menu,
  Moon,
  MoveUpRight,
  Send,
  Sparkles,
  Star,
  Sun,
  Smartphone,
  Terminal,
  X,
  Zap,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ?? "";

const roles = [...portfolioRoles];
const projects = [...portfolioProjects];
const skills = [...portfolioSkills];
const processSteps = [...portfolioProcess];
const experiences = [...fallbackExperiences];
const educationEntries = [...fallbackEducationEntries];
const certificates = [...fallbackCertificates];
const projectIconMap = {
  Layers3,
  Database,
  HardHat,
  Smartphone,
  Computer,
} as const;

type ProjectIconName = keyof typeof projectIconMap;
type PortfolioProject = {
  id?: number | string;
  number?: string;
  title: string;
  description: string;
  result?: string;
  stack: string[];
  type?: string;
  cover?: string;
  coverAlt?: string;
  accent?: string;
  icon?: ProjectIconName | React.ComponentType<{ className?: string }>;
  link?: string | null;
  featured?: boolean;
  likes?: number;
};
type PortfolioSkill = string | { id?: number; name: string; category?: string };
type PortfolioService = {
  id?: number | string;
  title: string;
  description: string;
  icon: string;
};
type JournalEntry = {
  id?: number | string;
  category: string;
  title: string;
  excerpt: string;
  url?: string | null;
};
type SocialAccount = { id?: number | string; platform: string; url: string };
const serviceIconMap = { Code2, Layers3, Database } as const;

function getProjectCover(
  title: unknown,
  savedCover: string | null | undefined,
  index: number,
) {
  const normalizedTitle =
    typeof title === "string" ? title.trim().toLowerCase() : "";
  const matchingDefault = projects.find((project) => {
    const defaultTitle = project.title.toLowerCase();
    return (
      normalizedTitle === defaultTitle ||
      normalizedTitle.startsWith(`${defaultTitle} `)
    );
  });
  const isBundledCover = projects.some(
    (project) => project.cover === savedCover,
  );

  if (matchingDefault && (isBundledCover || !savedCover)) {
    return matchingDefault.cover;
  }

  return (
    savedCover ||
    projects[index % projects.length]?.cover ||
    "/project-dashboard.jpg"
  );
}

export default function Page() {
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);
  const [projectItems, setProjectItems] = useState<PortfolioProject[]>(
    projects as PortfolioProject[],
  );
  const [skillItems, setSkillItems] = useState<PortfolioSkill[]>(skills);
  const [experienceItems, setExperienceItems] = useState(experiences);
  const [educationItems, setEducationItems] = useState(educationEntries);
  const [certificateItems, setCertificateItems] = useState(certificates);
  const [profile, setProfile] = useState(fallbackProfile);
  const [serviceItems, setServiceItems] = useState<PortfolioService[]>([
    ...defaultServices,
  ]);
  const [journalItems, setJournalItems] = useState<JournalEntry[]>([
    ...fallbackJournalEntries,
  ]);
  const [socialItems, setSocialItems] = useState<SocialAccount[]>([
    ...fallbackSocialAccounts,
  ]);
  const [siteSettings, setSiteSettings] = useState(fallbackSettings);
  const [contactStatus, setContactStatus] = useState<
    "idle" | "sending" | "success" | "error" | "partial"
  >("idle");
  const [contactError, setContactError] = useState("");
  const [contactOutcome, setContactOutcome] = useState<"sent" | "stored" | null>(
    null,
  );
  const [contactMailto, setContactMailto] = useState("");
  const router = useRouter();
  const [adminClicks, setAdminClicks] = useState(0);
  const clickResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    function handleBrandMarkClick(
    event: React.MouseEvent<HTMLSpanElement>,
  ) {
    event.preventDefault();
    event.stopPropagation();

    if (clickResetTimer.current) {
      clearTimeout(clickResetTimer.current);
      clickResetTimer.current = null;
    }

    const nextCount = adminClicks + 1;

    if (nextCount >= 7) {
      setAdminClicks(0);
      router.push("/admin");
      return;
    }

    setAdminClicks(nextCount);
    clickResetTimer.current = setTimeout(() => {
      setAdminClicks(0);
      clickResetTimer.current = null;
    }, 2000);
  }


  useEffect(() => {
    return () => {
      if (clickResetTimer.current) {
        window.clearTimeout(clickResetTimer.current);
      }
    };
  }, []);

  async function handleContactSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContactStatus("sending");
    setContactError("");
    setContactOutcome(null);
    setContactMailto("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const submission = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      message: String(form.get("message") ?? ""),
    };
    const emailBody = new URLSearchParams({
      subject: "Portfolio contact submission",
      body: `Name: ${submission.name}\nEmail: ${submission.email}\n\nMessage:\n${submission.message}`,
    });
    setContactMailto(
      `mailto:${encodeURIComponent(siteSettings.contactEmail)}?${emailBody.toString()}`,
    );
    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false || result.warning) {
        setContactError(
          result.error ||
            result.warning ||
            "The contact service could not process your message. Use the email-app link below or try again later.",
        );
        setContactOutcome(
          result.sent ? "sent" : result.stored ? "stored" : null,
        );
        setContactStatus(
          result.sent || result.stored || result.fallback ? "partial" : "error",
        );
        if (result.sent) formElement.reset();
        return;
      }

      setContactStatus("success");
      setContactOutcome("sent");
      setContactMailto("");
      formElement.reset();
    } catch {
      setContactError("Could not reach the contact service. Use the email-app link below to send your message.");
      setContactStatus("error");
    }
  }

  useEffect(() => {
    const timer = window.setInterval(
      () => setRoleIndex((current) => (current + 1) % roles.length),
      2800,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    async function loadPortfolioContent() {
      try {
        const response = await fetch(`${API_BASE}/api/content`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = await response.json();

        if (Array.isArray(data.projects)) {
          setProjectItems(
            data.projects.map((project: any, index: number) => {
              const normalizedTitle = String(project.title ?? "")
                .trim()
                .toLowerCase();
              const matchingDefault = projects.find((defaultProject) => {
                const defaultTitle = defaultProject.title.toLowerCase();
                return (
                  normalizedTitle === defaultTitle ||
                  normalizedTitle.startsWith(`${defaultTitle} `)
                );
              });

              return {
                ...project,
                number: String(
                  project.number ?? project.id ?? index + 1,
                ).padStart(2, "0"),
                type: getProjectCategoryLabel(project),
                cover: getProjectCover(project.title, project.cover, index),
                coverAlt:
                  project.coverAlt ??
                  matchingDefault?.coverAlt ??
                  `${project.title ?? "Project"} preview`,
                result:
                  project.result ??
                  matchingDefault?.result ??
                  project.description ??
                  "Project delivered",
                stack: Array.isArray(project.stack)
                  ? project.stack
                  : String(project.tech ?? "")
                      .split(",")
                      .map((tag: string) => tag.trim())
                      .filter(Boolean),
                accent:
                  project.accent ??
                  matchingDefault?.accent ??
                  ["emerald", "blue", "amber", "violet"][index % 4],
                icon:
                  typeof project.icon === "string" &&
                  Object.prototype.hasOwnProperty.call(
                    projectIconMap,
                    project.icon,
                  )
                    ? (project.icon as ProjectIconName)
                    : (matchingDefault?.icon ??
                      ["Layers3", "Database", "HardHat", "Smartphone"][
                        index % 4
                      ]),
              };
            }),
          );
        }
        if (Array.isArray(data.skills)) {
          setSkillItems(
            data.skills.map((skill: any) =>
              typeof skill === "string"
                ? skill
                : {
                    id: skill.id,
                    name: skill.name,
                    category: skill.category,
                  },
            ),
          );
        }
        if (Array.isArray(data.experiences)) {
          setExperienceItems(data.experiences);
        }
        if (Array.isArray(data.education)) {
          setEducationItems(data.education);
        }
        if (Array.isArray(data.certifications)) {
          setCertificateItems(data.certifications);
        }
        if (data.profile) setProfile(data.profile);
        if (Array.isArray(data.services)) setServiceItems(data.services);
        if (Array.isArray(data.journal)) setJournalItems(data.journal);
        if (Array.isArray(data.socialAccounts))
          setSocialItems(data.socialAccounts);
        if (data.settings) setSiteSettings(data.settings);
      } catch {
        // Keep the built-in fallback content when the API is unavailable.
      }
    }

    void loadPortfolioContent();
    return subscribeToPortfolioContentChanges(
      () => void loadPortfolioContent(),
    );
  }, []);

  useEffect(() => {
    document.title = siteSettings.siteTitle;
  }, [siteSettings.siteTitle]);

  function openContact(
    event?: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) {
    event?.preventDefault();
    setContactOpen(true);
    setContactStatus("idle");
  }

  return (
    <main className={dark ? "site-shell dark-mode" : "site-shell light-mode"}>
      <div className="noise" aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Alemu Kelemework home">
            <span className="brand-mark" onClick={handleBrandMarkClick}>
            AK
          </span>

          <span>
            alemu<span className="brand-dot">.</span>dev
          </span>
        </a>
        <nav
          className={menuOpen ? "main-nav open" : "main-nav"}
          aria-label="Main navigation"
        >
          <a href="#top" onClick={() => setMenuOpen(false)}>
            Home
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
          <a href="#skills" onClick={() => setMenuOpen(false)}>
            Skills
          </a>
          <a href="#work" onClick={() => setMenuOpen(false)}>
            Projects
          </a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>
            Experience
          </a>
          <a href="#education" onClick={() => setMenuOpen(false)}>
            Education
          </a>
          <a href="#services" onClick={() => setMenuOpen(false)}>
            Services
          </a>
          <a href="#journal" onClick={() => setMenuOpen(false)}>
            Journal
          </a>
            <a href="#certificates" onClick={() => setMenuOpen(false)}>
              Certificates
            </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>
        </nav>
        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={() => setDark(!dark)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <a className="header-cta" href="#contact" onClick={openContact}>
            Let's talk <ArrowUpRight />
          </a>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section className="hero section-wrap" id="top">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" /> {profile.role}{" "}
            <span className="eyebrow-line" />
            <span className="hero-techline">
              Next.js · NestJS · Prisma · PostgreSQL
            </span>
          </div>
          <h1>
            Hi, I'm
            <br />
            <em>{profile.displayName}</em>
          </h1>
          <p className="hero-intro">
            {profile.heroIntro}
            <span>{profile.heroDetail}</span>
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">
              <Send /> View my projects <ArrowUpRight />
            </a>
            <a
              className="button button-ghost"
              href="/api/download-cv"
                target="_blank"
                rel="noopener noreferrer"
              aria-label="Download CV"
            >
              Download CV <ArrowDown />
            </a>
          </div>
          <div className="hero-socials" aria-label="Social links">
            {Array.from(
              new Map(
                socialItems.map((account) => {
                  const key = account.platform.toLowerCase().replace(/[^a-z0-9]/g, "");
                  return [key || account.url.toLowerCase(), { ...account, key }];
                }),
              ).values(),
            ).map((account) => {
              const urlLower = account.url.toLowerCase();
              const isMailto = urlLower.startsWith("mailto:") || account.key === "email" || account.key === "mail";
              const href = isMailto && !urlLower.startsWith("mailto:") ? `mailto:${account.url}` : account.url;
              const key = account.key;
              const renderIcon = () => {
                if (key.includes("github") || urlLower.includes("github.com")) {
                  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>;
                }
                if (key.includes("linkedin") || urlLower.includes("linkedin.com")) {
                  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>;
                }
                if (isMailto) return <Mail />;
                if (key.includes("telegram") || urlLower.includes("t.me")) return <Send />;
                if (key === "x" || key.includes("twitter") || urlLower.includes("x.com") || urlLower.includes("twitter.com")) {
                  return <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
                }
                if (key.includes("youtube") || urlLower.includes("youtube.com") || urlLower.includes("youtu.be")) {
                  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>;
                }
                if (key.includes("instagram") || urlLower.includes("instagram.com")) {
                  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
                }
                if (key.includes("facebook") || urlLower.includes("facebook.com")) {
                  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
                }
                if (key.includes("tiktok") || urlLower.includes("tiktok.com")) {
                  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>;
                }
                try {
                  const domain = new URL(account.url).hostname;
                  return <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`} alt="" width={18} height={18} className="rounded-sm object-contain" />;
                } catch {
                  return <Globe2 />;
                }
              };
              return (
                <a key={account.id ?? account.key} href={href} target={isMailto ? undefined : "_blank"} rel={isMailto ? undefined : "noreferrer"} aria-label={account.platform} title={account.platform}>
                  {renderIcon()}
                </a>
              );
            })}
          </div>
        </div>
        <div className="hero-aside">
          <div className="portrait-halo" />
          <div className="portrait-frame">
            <img
              src={profile.portraitUrl}
              alt={`Portrait of ${profile.displayName}`}
            />
          </div>
          <div className="hero-signature" aria-hidden="true">
            Alemu <span>Kelemework</span>
          </div>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-callout clean-callout">
            <Code2 />
            <span>
              <strong>Clean Code</strong>
              <small>Best Practices</small>
            </span>
          </div>
          <div className="hero-callout solve-callout">
            <Sparkles />
            <span>
              <strong>Problem Solver</strong>
              <small>Think & Build</small>
            </span>
          </div>
          <div className="hero-callout learn-callout">
            <Zap />
            <span>
              <strong>Fast Learner</strong>
              <small>Always Improving</small>
            </span>
          </div>
          <div className="hero-terminal">
            <div className="terminal-top">
              <span />
              <span />
              <span />
              <small>alemu@portfolio ~</small>
            </div>
            <div className="terminal-body">
              <p>
                <span className="terminal-muted">const</span>{" "}
                <span className="terminal-variable">developer</span> = {"{"}
              </p>
              <p className="indent">
                <span className="terminal-key">name</span>:{" "}
                <span className="terminal-string">"{profile.displayName}"</span>
                ,
              </p>
              <p className="indent">
                <span className="terminal-key">role</span>:{" "}
                <span className="terminal-string terminal-role">
                  "{roles[roleIndex]}"
                </span>
                ,
              </p>
              <p className="indent">
                <span className="terminal-key">focus</span>:{" "}
                <span className="terminal-string terminal-focus">
                  "great products"
                </span>
                ,
              </p>
              <p className="indent">
                <span className="terminal-key">status</span>:{" "}
                <span className="terminal-string terminal-status">
                  "open to build"
                </span>
                ,
              </p>
              <p>{"}"};</p>
              <p className="terminal-cursor">_</p>
            </div>
          </div>
          <div className="hero-stack" aria-label="Core technologies">
            {["Next.js", "NestJS", "Prisma", "PostgreSQL"].map(
              (skill, index) => (
                <span key={skill}>
                  <i data-tech={skill.toLowerCase().replace(".", "")}>
                    {["N", "N", "◇", "▤"][index]}
                  </i>
                  {skill}
                </span>
              ),
            )}
          </div>
          <div className="hero-index">
            01 <span>/</span> 04
          </div>
        </div>
      </section>

      <a
        className="scroll-cue"
        href="#about"
        aria-label="Scroll down to About me"
        onClick={(e) => {
          e.preventDefault();
          const step = Math.max(Math.round(window.innerHeight * 0.75), 320);
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({
            top: Math.min(window.scrollY + step, maxScroll),
            behavior: "smooth",
          });
        }}
      >
        <span>Scroll Down</span>
        <ArrowDown />
      </a>
      <div
        className="hero-stats section-wrap"
        aria-label="Portfolio highlights"
      >
        <div>
          <GraduationCap />
          <strong>10+</strong>
          <span>Projects completed</span>
        </div>
        <div>
          <Code2 />
          <strong>4+</strong>
          <span>Years learning</span>
        </div>
        <div>
          <MapPin />
          <strong>Addis Ababa</strong>
          <span>Based in Ethiopia</span>
        </div>
        <div>
          <Star />
          <strong>{skills.length}+</strong>
          <span>Technologies used</span>
        </div>
      </div>

      <div className="ticker">
        <div className="ticker-track">
          <span>FULL-STACK DEVELOPMENT</span>
          <span className="ticker-star">✳</span>
          <span>PRODUCT THINKING</span>
          <span className="ticker-star">✳</span>
          <span>CREATIVE ENGINEERING</span>
          <span className="ticker-star">✳</span>
          <span>FULL-STACK DEVELOPMENT</span>
        </div>
      </div>

      <section className="about section-wrap section-grid" id="about">
        <div className="section-label">
          <span>01</span>
          <span>About me</span>
        </div>
        <div className="about-content">
          <div className="section-heading">
            <h2>
              Curious by nature.
              <br />
              <span>Precise by craft.</span>
            </h2>
            <p>Good software is felt before it is explained.</p>
          </div>
          <div className="about-columns">
            <p>{profile.aboutPrimary}</p>
            <p>{profile.aboutSecondary}</p>
          </div>
          <div className="about-meta">
            <div>
              <strong>{profile.yearsLearning}</strong>
              <span>
                Years learning
                <br />
                and building
              </span>
            </div>
            <div>
              <strong>{profile.projectsCompleted}</strong>
              <span>
                Projects
                <br />
                completed
              </span>
            </div>
            <div>
              <strong>∞</strong>
              <span>
                Ideas left
                <br />
                to explore
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="experience section-wrap section-grid" id="experience">
        <div className="section-label">
          <span>02</span>
          <span>Experience</span>
        </div>
        <div className="experience-content">
          <div className="section-heading">
            <h2>
              Where I've
              <br />
              <span>learned.</span>
            </h2>
            <p>Growing through real problems, real teams, and real users.</p>
          </div>
          <div className="timeline">
            {experienceItems.map((item) => (
              <div
                className="timeline-item"
                key={`${item.period}-${item.organization}`}
              >
                <div className="timeline-date">{item.period}</div>
                <div>
                  <h3>
                    {item.role} <span>@ {item.organization}</span>
                  </h3>
                  <p>{item.description}</p>
                </div>
                <MoveUpRight />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="work section-wrap section-grid" id="work">
        <div className="section-label">
          <span>03</span>
          <span>Selected work</span>
        </div>
        <div className="work-content">
          <div className="section-heading">
            <h2>
              Things I've <span>built.</span>
            </h2>
            <p>Selected work where technology meets intention.</p>
          </div>
          <div className="project-grid">
            {projectItems.map((project) => {
              const resolvedIcon =
                typeof project.icon === "string"
                  ? (projectIconMap[project.icon as ProjectIconName] ?? Layers3)
                  : (project.icon ?? Layers3);
              const Icon = resolvedIcon;
              return (
                <article
                  className={`project-card ${project.accent}`}
                  key={project.id ?? project.number}
                >
                  <div className="project-visual">
                    <img
                      src={project.cover}
                      alt={project.coverAlt}
                      loading="lazy"
                    />
                    <span className="project-category">
                      {project.number} / {project.type}
                      {project.featured ? " · Featured" : ""}
                    </span>
                    <div className="project-actions">
                      <ProjectLikeButton
                        projectId={typeof project.id === "number" ? project.id : undefined}
                        initialLikes={typeof project.likes === "number" ? project.likes : 0}
                      />
                      {project.link ? (
                        <a
                          className="project-external"
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${project.title}`}
                        >
                          <ArrowUpRight />
                        </a>
                      ) : (
                        <span className="project-external" aria-hidden="true">
                          <ArrowUpRight />
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="project-details">
                    <span className="project-icon">
                      <Icon />
                    </span>
                    <div className="project-copy">
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      <span className="project-result">
                        <Check /> {project.result}
                      </span>
                      <div className="tag-list">
                        {project.stack.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  {project.link && (
                    <div className="project-card-footer">
                      <a
                        className="project-view-link"
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View project <ArrowUpRight />
                      </a>
                    <ProjectLikeButton projectId={typeof project.id === "number" ? project.id : undefined} initialLikes={typeof project.likes === "number" ? project.likes : 0} />
                  
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="services section-wrap section-grid" id="services">
        <div className="section-label">
          <span>04</span>
          <span>What I do</span>
        </div>
        <div className="services-content">
          <div className="section-heading">
            <h2>
              From first
              <br />
              <span>idea to launch.</span>
            </h2>
            <p>
              Focused support for products that need both taste and technical
              depth.
            </p>
          </div>
          <div className="service-grid">
            {serviceItems.map((service, index) => {
              const Icon =
                serviceIconMap[service.icon as keyof typeof serviceIconMap] ??
                Code2;
              return (
                <div key={service.id ?? `${service.title}-${index}`}>
                  <span className="service-icon">
                    <Icon />
                  </span>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="process section-wrap section-grid">
        <div className="section-label">
          <span>05</span>
          <span>My process</span>
        </div>
        <div className="process-content">
          <div className="section-heading">
            <h2>
              Simple, not
              <br />
              <span>simplistic.</span>
            </h2>
            <p>A practical rhythm for moving from ambiguity to momentum.</p>
          </div>
          <div className="process-grid">
            {processSteps.map(([number, title, description]) => (
              <div className="process-item" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="skills section-wrap section-grid" id="skills">
        <div className="section-label">
          <span>06</span>
          <span>Toolkit</span>
        </div>
        <div className="skills-content">
          <div className="section-heading">
            <h2>
              My everyday
              <br />
              <span>stack.</span>
            </h2>
            <p>Tools I use to turn ideas into reliable products.</p>
          </div>
          <div className="skill-cloud">
            {skillItems.map((skill, index) => (
              <span
                className={
                  index === 4 || index === 7
                    ? "skill-pill featured"
                    : "skill-pill"
                }
                key={
                  typeof skill === "string"
                    ? skill
                    : (skill.id ?? `${skill.name}-${index}`)
                }
              >
                {typeof skill === "string" ? (
                  <>
                    <SkillIcon name={skill} />
                    <span>{skill}</span>
                  </>
                ) : (
                  <>
                    <SkillIcon name={skill.name} category={skill.category} />
                    <span>{skill.name}</span>
                    {skill.category && skill.category !== "general" && (
                      <small className="skill-category">{skill.category}</small>
                    )}
                  </>
                )}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="education section-wrap section-grid" id="education">
        <div className="section-label">
          <span>07</span>
          <span>Education</span>
        </div>
        <div className="education-content">
          <div className="section-heading">
            <h2>
              Always
              <br />
              <span>learning.</span>
            </h2>
            <p>Foundations that keep my practice curious and rigorous.</p>
          </div>
          {educationItems.map((item) => (
            <div
              className="education-card"
              key={`${item.period}-${item.degree}`}
            >
              <div>
                <span className="card-kicker">{item.period}</span>
                <h3>{item.degree}</h3>
                <p>{item.institution}</p>
                {item.details && <p style={{ marginTop: 8 }}>{item.details}</p>}
              </div>
              <span className="education-badge">{item.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section
        className="credentials section-wrap section-grid scroll-mt-24"
        id="certificates"
      >
        <div className="section-label">
          <span>08</span>
          <span>Credentials</span>
        </div>
        <div className="credentials-content">
          <div className="section-heading">
            <h2>
              Proof of
              <br />
              <span>practice.</span>
            </h2>
            <p>
              A growing record of the systems, tools, and ideas behind the work.
            </p>
          </div>
          <div className="credential-grid">
            {certificateItems.map((item, index) => (
              <article key={`${item.title}-${index}`}>
                <span className="credential-mark">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{item.title}</h3>
                <p>
                  {item.issuer}
                  {item.date ? ` · ${item.date}` : ""}
                </p>
                {item.url && (
                  <a
                    className="credential-link"
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View credential <ArrowUpRight />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="journal section-wrap section-grid" id="journal">
        <div className="section-label">
          <span>09</span>
          <span>Journal</span>
        </div>
        <div className="journal-content">
          <div className="section-heading">
            <h2>
              Notes from
              <br />
              <span>the build.</span>
            </h2>
            <p>
              Short reflections on software, systems, and learning in public.
            </p>
          </div>
          <div className="journal-list">
            {journalItems.map((entry, index) => (
              <article key={entry.id ?? entry.title}>
                <span>
                  {String(index + 1).padStart(2, "0")} ·{" "}
                  {entry.category.toUpperCase()}
                </span>
                <h3>
                  {entry.url ? (
                    <a href={entry.url} target="_blank" rel="noreferrer">
                      {entry.title} <ArrowUpRight />
                    </a>
                  ) : (
                    <>
                      {entry.title} <ArrowUpRight />
                    </>
                  )}
                </h3>
                <p>{entry.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="contact section-wrap" id="contact">
        <div className="contact-inner">
          <div>
            <div className="eyebrow">
              <span className="status-dot" /> Have a project in mind?
            </div>
            <h2>
              Let's make
              <br />
              <em>something useful.</em>
            </h2>
            <p className="contact-copy">
              Have a question, an idea, or a problem worth solving? I'd love to
              hear about it.
            </p>
          </div>
          <button
            className="contact-button"
            type="button"
            onClick={() => {
              setContactOpen(true);
              setContactStatus("idle");
            }}
          >
            Start a conversation <Mail />
          </button>
        </div>
      </section>

      {contactOpen && (
        <div
          className="contact-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setContactOpen(false);
          }}
        >
          <section
            className="contact-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
          >
            <button
              className="modal-close"
              type="button"
              onClick={() => setContactOpen(false)}
              aria-label="Close contact form"
            >
              <X />
            </button>
            <span className="card-kicker">LET'S CONNECT</span>
            <h2 id="contact-title">Start a conversation.</h2>
            <p>
              Tell me a little about what you're building. I'll get back to you
              soon.
            </p>
            {contactStatus === "success" || contactStatus === "partial" ? (
              <div
                className={`contact-success${contactStatus === "partial" ? " contact-warning" : ""}`}
              >
                <Check />
                <strong>
                  {contactOutcome === "stored" ? "Message saved." : "Message sent."}
                </strong>
                <span>
                  {contactStatus === "partial"
                    ? contactError
                    : "Thanks for reaching out. I'll be in touch soon."}
                </span>
                {contactOutcome !== "sent" && contactMailto && (
                  <a className="contact-email-fallback" href={contactMailto}>
                    Open your email app to send this message
                  </a>
                )}
                <button
                  className="button button-primary"
                  type="button"
                  onClick={() => setContactOpen(false)}
                >
                  Close
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <label htmlFor="contact-name">
                  Name
                  <input
                    id="contact-name"
                    name="name"
                    required
                    minLength={2}
                    autoComplete="name"
                  />
                </label>
                <label htmlFor="contact-email">
                  Email
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                </label>
                <label htmlFor="contact-message">
                  Message
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                  />
                </label>
                {contactError && (
                  <p className="contact-error" role="alert">
                    {contactError}
                  </p>
                )}
                {contactMailto && contactStatus === "error" && (
                  <a className="contact-email-fallback" href={contactMailto}>
                    Open your email app to send this message
                  </a>
                )}
                <button
                  className="button button-primary"
                  type="submit"
                  disabled={contactStatus === "sending"}
                >
                  {contactStatus === "sending" ? "Sending..." : "Send message"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

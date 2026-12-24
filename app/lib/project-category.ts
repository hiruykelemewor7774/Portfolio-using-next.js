export interface ProjectCategoryInput {
  type?: string | null;
  category?: string | null;
  title?: string | null;
  description?: string | null;
  tags?: string[] | null;
}

export function getProjectCategoryLabel(project: ProjectCategoryInput): string {
  const explicit = (project.type ?? project.category ?? "").trim();
  if (explicit && explicit.toLowerCase() !== "portfolio project") {
    return explicit;
  }

  const haystack = [
    project.title ?? "",
    project.description ?? "",
    ...(project.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();

  if (/\b(task|workflow|sprint|kanban|operations|ops|swagger|employee|hr)\b/.test(haystack)) {
    return "Operations platform";
  }
  if (/\b(restaurant|menu|pos|table|reservation|order|hotel|hospitality|kerami|qene)\b/.test(haystack)) {
    return "Business software";
  }
  if (/\b(construction|contractor|site|tender|material|boq|weather)\b/.test(haystack)) {
    return "Construction platform";
  }
  if (/\b(portfolio|resume|cv|personal|showcase)\b/.test(haystack)) {
    return "Personal showcase";
  }
  if (/\b(ai|ml|vision|detection|model|flask|tensorflow|pytorch|diagnosis)\b/.test(haystack)) {
    return "AI & vision system";
  }
  if (/\b(android|kotlin|java|mobile|apk|capacitor|firestore)\b/.test(haystack)) {
    return "Mobile application";
  }
  if (/\b(payment|chapa|billing|invoice|fintech|wallet)\b/.test(haystack)) {
    return "FinTech & billing";
  }

  return "Web application";
}
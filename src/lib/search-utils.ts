import type { PolymerGrade } from "@/data/gradesCatalog";

export function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s,;/|+]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function compactText(value: string): string {
  return value.toLowerCase().replace(/[\s\-_/]+/g, "");
}

function tokenMatchesGrade(
  token: string,
  tokenCompact: string,
  fullText: string,
  fullCompact: string,
  gradeLower: string,
  brandLower: string,
  catLower: string
): boolean {
  if (token.length <= 2) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const wordRegex = new RegExp(`\\b${escaped}\\b`, "i");
    return (
      gradeLower.includes(token) ||
      brandLower.includes(token) ||
      catLower.includes(token) ||
      wordRegex.test(fullText)
    );
  }
  return fullText.includes(token) || (tokenCompact.length >= 2 && fullCompact.includes(tokenCompact));
}

export function buildGradeSearchableText(g: PolymerGrade): string {
  return [
    g.brand,
    g.grade,
    g.officialGradeName,
    g.category,
    g.subCategory,
    g.application,
    g.origin,
    g.mfi,
    g.density,
    g.vaContent,
    g.carrierResin,
    g.notes,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/**
 * Scores and filters polymer grades for single- or multi-word queries.
 * - Prioritizes grades where ALL query words match across brand, grade, category,
 *   subcategory, application, origin, or specs.
 * - If no grade matches every word in a multi-word query, falls back to related
 *   grades ranked by the number of matching words.
 */
export function filterAndRankGrades(
  grades: PolymerGrade[],
  query: string
): PolymerGrade[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return grades;

  const tokens = tokenizeQuery(trimmed);
  if (tokens.length === 0) return grades;

  const compactQuery = compactText(trimmed);

  type Scored = { grade: PolymerGrade; matchedCount: number; score: number };
  const exactAll: Scored[] = [];
  const partial: Scored[] = [];

  for (const g of grades) {
    const fullText = buildGradeSearchableText(g);
    const fullCompact = compactText(fullText);
    const gradeLower = (g.grade || "").toLowerCase();
    const brandLower = (g.brand || "").toLowerCase();
    const catLower = (g.category || "").toLowerCase();

    let matchedCount = 0;
    let score = 0;

    for (const token of tokens) {
      const tokenCompact = compactText(token);
      if (
        tokenMatchesGrade(
          token,
          tokenCompact,
          fullText,
          fullCompact,
          gradeLower,
          brandLower,
          catLower
        )
      ) {
        matchedCount++;
        score += 10;
        if (gradeLower === token || compactText(gradeLower) === tokenCompact) score += 40;
        else if (gradeLower.includes(token)) score += 20;
        if (brandLower === token || brandLower.includes(token)) score += 15;
        if (catLower === token) score += 25;
        else if (catLower.includes(token)) score += 10;
      }
    }

    if (matchedCount === 0) continue;

    if (fullText.includes(trimmed) || (compactQuery.length >= 2 && fullCompact.includes(compactQuery))) {
      score += 50;
    }

    if (matchedCount === tokens.length) {
      exactAll.push({ grade: g, matchedCount, score });
    } else if (tokens.length > 1) {
      partial.push({ grade: g, matchedCount, score });
    }
  }

  if (exactAll.length > 0) {
    exactAll.sort((a, b) => b.score - a.score);
    return exactAll.map((item) => item.grade);
  }

  partial.sort((a, b) => b.matchedCount - a.matchedCount || b.score - a.score);
  return partial.map((item) => item.grade);
}

/**
 * Matches any text fields against a multi-word query and returns a relevance score
 * (0 if no tokens match). Useful for categories, products, and brands in predictive search.
 */
export function scoreTextMatch(fields: Array<string | undefined>, query: string): number {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return 0;

  const tokens = tokenizeQuery(trimmed);
  if (tokens.length === 0) return 0;

  const combined = fields.filter(Boolean).join(" ").toLowerCase();
  const combinedCompact = compactText(combined);

  let matchedCount = 0;
  let score = 0;

  for (const token of tokens) {
    const tokenCompact = compactText(token);
    if (combined.includes(token) || (tokenCompact.length >= 2 && combinedCompact.includes(tokenCompact))) {
      matchedCount++;
      score += 10;
    }
  }

  if (matchedCount === 0) return 0;
  if (matchedCount === tokens.length) score += 30;
  if (combined.includes(trimmed)) score += 25;

  return score;
}

/**
 * Finds an exact or unambiguous single grade match so pressing Enter in search
 * opens `/grades/<id>` directly (e.g. "APC H312", "H312", "apc-h312").
 */
export function findDirectGradeMatch(
  grades: PolymerGrade[],
  query: string
): PolymerGrade | null {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return null;

  const normalizedSlug = trimmed.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const queryCompact = compactText(trimmed);

  const exact = grades.find((g) => {
    const idLower = g.id.toLowerCase();
    const gradeCompact = compactText(g.grade || "");
    const fullCompact = compactText(`${g.brand} ${g.grade}`);
    const officialCompact = g.officialGradeName ? compactText(g.officialGradeName) : "";

    return (
      idLower === trimmed ||
      idLower === normalizedSlug ||
      (gradeCompact.length >= 2 && gradeCompact === queryCompact) ||
      (fullCompact.length >= 2 && fullCompact === queryCompact) ||
      (officialCompact.length >= 2 && officialCompact === queryCompact)
    );
  });

  if (exact) return exact;

  const ranked = filterAndRankGrades(grades, trimmed);
  if (ranked.length === 1) return ranked[0];

  return null;
}

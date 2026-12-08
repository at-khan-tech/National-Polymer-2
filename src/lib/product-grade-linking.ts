import type { PolymerGrade } from "@/data/gradesCatalog";
import type { ProductDetail } from "@/data/productsData";

const CATEGORY_TO_PRODUCT_SLUG: Record<string, string> = {
  PP: "pp",
  HDPE: "pe",
  MDPE: "pe",
  LDPE: "pe",
  LLDPE: "pe",
  PE: "pe",
  PVC: "pvc",
  PET: "pet",
  PS: "ps",
  EVA: "eva",
  MASTERBATCH: "masterbatch-additives",
  "MASTERBATCH & ADDITIVES": "masterbatch-additives",
  ENGINEERING: "engineering-plastics",
  "ENGINEERING PLASTICS": "engineering-plastics",
  RECYCLED: "recycled",
  "NEAR PRIME": "near-prime",
  "NEAR-PRIME": "near-prime",
  "OFF GRADE": "off-grade",
  "OFF-GRADE": "off-grade",
};

const SLUG_TO_CATEGORIES: Record<string, string[]> = {
  pp: ["PP"],
  pe: ["HDPE", "MDPE", "LDPE", "LLDPE", "PE"],
  pvc: ["PVC"],
  pet: ["PET"],
  ps: ["PS"],
  eva: ["EVA"],
  "masterbatch-additives": ["MASTERBATCH"],
  "engineering-plastics": ["ENGINEERING"],
  recycled: ["RECYCLED"],
  "near-prime": ["NEAR PRIME", "NEAR-PRIME"],
  "off-grade": ["OFF GRADE", "OFF-GRADE"],
};

function normalizeToken(value: string | undefined): string {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolves the parent product family URL slug for any polymer grade category.
 * Supports built-in mappings (e.g. HDPE/MDPE/LDPE/LLDPE -> "pe") as well as
 * custom product families created via Admin or Bulk Upload.
 */
export function getProductSlugForGrade(
  grade: { category: string; productSlug?: string },
  products?: ProductDetail[]
): string {
  if (grade.productSlug?.trim()) {
    return grade.productSlug.trim().toLowerCase();
  }

  const catUpper = (grade.category || "").trim().toUpperCase();
  if (CATEGORY_TO_PRODUCT_SLUG[catUpper]) {
    return CATEGORY_TO_PRODUCT_SLUG[catUpper];
  }

  if (products && products.length > 0) {
    const catNorm = normalizeToken(grade.category);
    const matched = products.find(
      (p) =>
        normalizeToken(p.slug) === catNorm ||
        normalizeToken(p.category) === catNorm ||
        normalizeToken(p.name) === catNorm
    );
    if (matched) return matched.slug;
  }

  return normalizeToken(grade.category) || "pp";
}

/**
 * Checks whether a grade belongs to a given product family (by explicit productSlug,
 * built-in family grouping, or dynamic slug/category matching for custom products).
 */
export function gradeMatchesProduct(
  grade: PolymerGrade & { productSlug?: string },
  product: Pick<ProductDetail, "slug" | "category" | "name">
): boolean {
  const slugLower = product.slug.toLowerCase();
  if (grade.productSlug && grade.productSlug.toLowerCase() === slugLower) {
    return true;
  }

  const gradeCatUpper = (grade.category || "").trim().toUpperCase();
  const mappedCategories = SLUG_TO_CATEGORIES[slugLower];
  if (mappedCategories) {
    return mappedCategories.some(
      (kw) => gradeCatUpper === kw || gradeCatUpper.includes(kw)
    );
  }

  // Dynamic fallback for custom products added via Admin or Bulk Upload
  const gradeCatToken = normalizeToken(grade.category);
  return (
    gradeCatToken === normalizeToken(product.slug) ||
    gradeCatToken === normalizeToken(product.category) ||
    gradeCatToken === normalizeToken(product.name)
  );
}

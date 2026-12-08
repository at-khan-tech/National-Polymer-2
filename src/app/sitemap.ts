import type { MetadataRoute } from "next";
import { getAllBlogs, getAllGrades, getAllProducts, getSiteSettings } from "@/lib/content-store";
import { SOLUTIONS_DATA } from "@/data/solutionsData";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.nationalpolymersfz.com"
  ).replace(/\/+$/, "");

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/products",
    "/manufacturers",
    "/applications",
    "/markets",
    "/solutions",
    "/enquiry",
    "/contact",
    "/privacy-policy",
    "/terms-of-trade",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/products" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/products" ? 0.9 : 0.7,
  }));

  const solutionRoutes: MetadataRoute.Sitemap = SOLUTIONS_DATA.map((sol) => ({
    url: `${baseUrl}/solutions/${encodeURIComponent(sol.slug)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const [products, grades, settings] = await Promise.all([
    getAllProducts().catch(() => []),
    getAllGrades().catch(() => []),
    getSiteSettings().catch(() => ({ blogsEnabled: false })),
  ]);

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // Strictly exclude archived / internal-only records from public sitemaps
  const gradeRoutes: MetadataRoute.Sitemap = grades
    .filter((g) => g.published !== false)
    .map((grade) => ({
      url: `${baseUrl}/grades/${encodeURIComponent(grade.id)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

  let blogRoutes: MetadataRoute.Sitemap = [];
  if (settings.blogsEnabled) {
    const blogs = await getAllBlogs().catch(() => []);
    blogRoutes = [
      {
        url: `${baseUrl}/blogs`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.65,
      },
      ...blogs
        .filter((b) => b.status === "published")
        .map((blog) => ({
          url: `${baseUrl}/blogs/${encodeURIComponent(blog.slug)}`,
          lastModified: now,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
    ];
  }

  return [
    ...staticRoutes,
    ...productRoutes,
    ...solutionRoutes,
    ...gradeRoutes,
    ...blogRoutes,
  ];
}

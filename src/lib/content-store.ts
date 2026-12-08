import { randomUUID } from "node:crypto";

import { BLOGS_DATA, type BlogPost } from "@/data/blogsData";
import { PRODUCTS_DATA, type ProductDetail } from "@/data/productsData";
import { ALL_MANUFACTURER_BRANDS, CANDIDATE_GRADES, type BrandInfo, type PolymerGrade } from "@/data/gradesCatalog";
import { INITIAL_EXHIBITIONS, type TradeShowEvent } from "@/data/exhibitionsData";
import type { CategoryType, OrderStatus } from "@/lib/database.types";
import { getSupabaseAdmin, throwIfDatabaseError } from "@/lib/supabase";

export type { BrandInfo, PolymerGrade, TradeShowEvent };

export interface ContentCategory {
  id: string;
  name: string;
  type: CategoryType;
}

export type { OrderStatus };

export type EnquiryStatus = "new" | "contacted" | "quoted" | "closed";

export interface SiteSettings {
  blogsEnabled: boolean;
}

export interface AdminEnquiry {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  destinationPort: string;
  country: string;
  productSlug: string;
  productName: string;
  grade: string;
  volume: string;
  packaging: string;
  notes: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  product: string;
  quantity: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

type BlogInput = Omit<Partial<BlogPost>, "content" | "tags"> & {
  title: string;
  category: string;
  author: string;
  excerpt: string;
  content: string | string[];
  imageUrl?: string;
  tags?: string[] | string;
  status?: "draft" | "published";
};

function toSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function normalizeArray(value: string | string[] | undefined) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean).map((item) => String(item).trim());
  }

  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toProduct(row: {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  overview: string[];
  specs: ProductDetail["specs"];
  sub_types: ProductDetail["subTypes"];
  applications: string[];
  packaging: string[];
  image_url: string;
}): ProductDetail {
  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    description: row.description,
    overview: row.overview,
    specs: row.specs,
    subTypes: row.sub_types,
    applications: row.applications,
    packaging: row.packaging,
    imageUrl: row.image_url,
  };
}

function toBlog(row: {
  slug: string;
  title: string;
  date: string;
  read_time: string;
  status: "draft" | "published";
  category: string;
  author: string;
  excerpt: string;
  content: string[];
  image_url: string;
  tags: string[];
}): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    readTime: row.read_time,
    status: row.status,
    category: row.category,
    author: row.author,
    excerpt: row.excerpt,
    content: row.content,
    imageUrl: row.image_url,
    tags: row.tags,
  };
}

function toAdminOrder(row: {
  id: string;
  order_number: string;
  customer: string;
  email: string;
  product: string;
  quantity: number;
  total: number;
  status: OrderStatus;
  created_at: string;
}): AdminOrder {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customer: row.customer,
    email: row.email,
    product: row.product,
    quantity: row.quantity,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
  };
}

function toAdminEnquiry(row: {
  id: string;
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  destination_port: string;
  country: string;
  product_slug: string;
  product_name: string;
  grade: string;
  volume: string;
  packaging: string;
  notes: string | null;
  status: EnquiryStatus;
  created_at: string;
}): AdminEnquiry {
  return {
    id: row.id,
    fullName: row.full_name,
    companyName: row.company_name,
    email: row.email,
    phone: row.phone,
    destinationPort: row.destination_port,
    country: row.country,
    productSlug: row.product_slug,
    productName: row.product_name,
    grade: row.grade,
    volume: row.volume,
    packaging: row.packaging,
    notes: row.notes || "",
    status: row.status || "new",
    createdAt: row.created_at,
  };
}

async function ensureCategory(name: string, type: CategoryType) {
  const supabase = getSupabaseAdmin();
  const { data: categories, error: selectError } = await supabase
    .from("admin_categories")
    .select("id, name, type")
    .eq("type", type);
  throwIfDatabaseError(selectError);

  const existing = categories?.find((category) => category.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    return existing;
  }

  const { data, error } = await supabase
    .from("admin_categories")
    .insert({ name, type })
    .select("id, name, type")
    .single();
  throwIfDatabaseError(error);
  return data;
}

export async function getAllProducts(): Promise<ProductDetail[]> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("products")
      .select("*")
      .order("name");
    throwIfDatabaseError(error);
    const mapped = (data ?? []).map(toProduct);
    return mapped.length > 0 ? mapped : PRODUCTS_DATA;
  } catch (error) {
    console.error("Failed to load products from Supabase, using local catalog data:", error);
    return PRODUCTS_DATA;
  }
}

export async function getAdminCategories(): Promise<ContentCategory[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("admin_categories")
    .select("id, name, type")
    .order("name");
  throwIfDatabaseError(error);
  return data ?? [];
}

export async function addAdminCategory(nameInput: string, type: CategoryType) {
  const name = nameInput.trim();
  if (!name) throw new Error("Category name is required.");
  if (name.length > 60) throw new Error("Category names must be 60 characters or fewer.");
  if (type !== "blog" && type !== "product") throw new Error("Invalid category type.");

  const supabase = getSupabaseAdmin();
  const { data: categories, error: selectError } = await supabase
    .from("admin_categories")
    .select("name")
    .eq("type", type);
  throwIfDatabaseError(selectError);
  if (categories?.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    throw new Error("A category with this name already exists.");
  }

  const { data, error } = await supabase
    .from("admin_categories")
    .insert({ name, type })
    .select("id, name, type")
    .single();
  throwIfDatabaseError(error);
  return data;
}

export async function deleteAdminCategory(id: string) {
  const { error } = await getSupabaseAdmin().rpc("delete_admin_category", { p_id: id });
  throwIfDatabaseError(error);
}

export async function updateAdminCategory(id: string, nameInput: string) {
  const name = nameInput.trim();
  if (!name) throw new Error("Category name is required.");
  if (name.length > 60) throw new Error("Category names must be 60 characters or fewer.");

  const { data, error } = await getSupabaseAdmin().rpc("rename_admin_category", {
    p_id: id,
    p_name: name,
  });
  throwIfDatabaseError(error);
  if (!data?.length) throw new Error("Category not found.");
  return data[0];
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("admin_orders")
    .select("*")
    .order("created_at", { ascending: false });
  throwIfDatabaseError(error);
  return (data ?? []).map(toAdminOrder);
}

export async function addAdminOrder(input: {
  customer: string;
  email: string;
  product: string;
  quantity: number;
  total: number;
}) {
  const customer = input.customer.trim();
  const email = input.email.trim();
  const product = input.product.trim();
  if (!customer || !email || !product) throw new Error("Customer, email, and product are required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid customer email address.");
  if (!Number.isInteger(input.quantity) || input.quantity < 1) throw new Error("Quantity must be a positive whole number.");
  if (!Number.isFinite(input.total) || input.total < 0) throw new Error("Total must be a valid non-negative amount.");

  const { data, error } = await getSupabaseAdmin()
    .from("admin_orders")
    .insert({
      order_number: `NP-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 4).toUpperCase()}`,
      customer,
      email,
      product,
      quantity: input.quantity,
      total: input.total,
      status: "pending",
    })
    .select("*")
    .single();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Unable to create the order.");
  return toAdminOrder(data);
}

export async function updateAdminOrderStatus(id: string, status: OrderStatus) {
  const validStatuses: OrderStatus[] = ["pending", "processing", "shipped", "completed", "cancelled"];
  if (!validStatuses.includes(status)) throw new Error("Invalid order status.");

  const { data, error } = await getSupabaseAdmin()
    .from("admin_orders")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Order not found.");
  return toAdminOrder(data);
}

export async function getAdminEnquiries(): Promise<AdminEnquiry[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });
  throwIfDatabaseError(error);
  return (data ?? []).map(toAdminEnquiry);
}

export async function updateAdminEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<AdminEnquiry> {
  const validStatuses: EnquiryStatus[] = ["new", "contacted", "quoted", "closed"];
  if (!validStatuses.includes(status)) throw new Error("Invalid enquiry status.");

  const { data, error } = await getSupabaseAdmin()
    .from("enquiries")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Enquiry not found.");
  return toAdminEnquiry(data);
}

export async function deleteAdminEnquiry(id: string): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("enquiries")
    .delete()
    .eq("id", id);
  throwIfDatabaseError(error);
}

const SETTINGS_STORAGE_PATH = "settings/site_settings.json";
const DEFAULT_SETTINGS: SiteSettings = {
  blogsEnabled: false, // Default invisible as requested
};

let cachedSettings: SiteSettings | null = null;
let cachedSettingsTime = 0;

export async function getSiteSettings(): Promise<SiteSettings> {
  const now = Date.now();
  if (cachedSettings && now - cachedSettingsTime < 5000) {
    return cachedSettings;
  }

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase.storage
      .from("uploads")
      .download(SETTINGS_STORAGE_PATH);

    if (!error && data) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (typeof parsed === "object" && parsed !== null && "blogsEnabled" in parsed) {
        cachedSettings = { blogsEnabled: Boolean(parsed.blogsEnabled) };
        cachedSettingsTime = now;
        return cachedSettings;
      }
    }
  } catch (err) {
    console.warn("Could not read site settings from Supabase Storage, using defaults:", err);
  }

  cachedSettings = DEFAULT_SETTINGS;
  cachedSettingsTime = now;
  return DEFAULT_SETTINGS;
}

export async function updateSiteSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const updated: SiteSettings = {
    ...current,
    ...settings,
  };

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(SETTINGS_STORAGE_PATH, Buffer.from(JSON.stringify(updated, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to save settings to storage: ${error.message}`);
  }

  cachedSettings = updated;
  cachedSettingsTime = Date.now();
  return updated;
}

export async function getAllBlogs(): Promise<BlogPost[]> {
  const settings = await getSiteSettings();
  if (!settings.blogsEnabled) {
    return [];
  }

  try {
    const { data, error } = await getSupabaseAdmin()
      .from("blogs")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });
    throwIfDatabaseError(error);
    const mapped = (data ?? []).map(toBlog);
    return mapped.length > 0 ? mapped : BLOGS_DATA;
  } catch (error) {
    console.error("Failed to load blogs from Supabase, using local articles data:", error);
    return BLOGS_DATA;
  }
}

export async function getAdminBlogs(): Promise<BlogPost[]> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("blogs")
      .select("*")
      .order("created_at", { ascending: false });
    throwIfDatabaseError(error);
    const mapped = (data ?? []).map(toBlog);
    return mapped.length > 0 ? mapped : BLOGS_DATA;
  } catch (error) {
    console.error("Failed to load admin blogs from Supabase, using local articles data:", error);
    return BLOGS_DATA;
  }
}

export async function addProduct(
  productInput: Partial<ProductDetail> & {
    name: string;
    category: string;
    tagline: string;
    description: string;
    imageUrl?: string;
  },
): Promise<ProductDetail> {
  const name = productInput.name?.trim();
  const category = productInput.category?.trim() || "General Polymer";
  const tagline = productInput.tagline?.trim() || "Custom polymer grade supplied by National Polymers.";
  const description = productInput.description?.trim() || "Custom product added via admin panel.";
  if (!name) throw new Error("Product name is required.");

  const product: ProductDetail = {
    slug: toSlug(name),
    name,
    category,
    tagline,
    description,
    overview: productInput.overview?.length ? productInput.overview : [description],
    specs: productInput.specs?.length
      ? productInput.specs
      : [{ property: "Core Grade", value: "Custom specification" }],
    subTypes: productInput.subTypes?.length
      ? productInput.subTypes
      : [{ name: "Custom Grade", mfi: "N/A", density: "N/A", useCase: "Custom processing requirement" }],
    applications: productInput.applications?.length ? productInput.applications : ["Custom application"],
    packaging: productInput.packaging?.length ? productInput.packaging : ["Standard packaging"],
    imageUrl: productInput.imageUrl?.trim() ||
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=80",
  };

  await ensureCategory(category, "product");
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .insert({
      slug: product.slug,
      name: product.name,
      category: product.category,
      tagline: product.tagline,
      description: product.description,
      overview: product.overview,
      specs: product.specs,
      sub_types: product.subTypes,
      applications: product.applications,
      packaging: product.packaging,
      image_url: product.imageUrl,
    })
    .select("*")
    .single();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Unable to create the product.");
  return toProduct(data);
}

export async function updateProduct(
  slug: string,
  productInput: { name: string; category: string; tagline: string; description: string; imageUrl?: string },
): Promise<ProductDetail> {
  const name = productInput.name.trim();
  const category = productInput.category.trim();
  const tagline = productInput.tagline.trim();
  const description = productInput.description.trim();
  if (!name || !category || !tagline || !description) {
    throw new Error("Name, category, tagline, and description are required.");
  }

  const supabase = getSupabaseAdmin();
  const { data: existing, error: selectError } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  throwIfDatabaseError(selectError);
  if (!existing) throw new Error("Product not found.");

  const nextSlug = toSlug(name);
  if (nextSlug !== slug) {
    const { data: duplicate, error: duplicateError } = await supabase
      .from("products")
      .select("slug")
      .eq("slug", nextSlug)
      .maybeSingle();
    throwIfDatabaseError(duplicateError);
    if (duplicate) throw new Error("A product with this name already exists.");
  }

  await ensureCategory(category, "product");
  const { data, error } = await supabase
    .from("products")
    .update({
      slug: nextSlug,
      name,
      category,
      tagline,
      description,
      overview: existing.overview.length === 1 ? [description] : existing.overview,
      image_url: productInput.imageUrl?.trim() || existing.image_url,
    })
    .eq("slug", slug)
    .select("*")
    .single();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Unable to update the product.");
  return toProduct(data);
}

export async function deleteProduct(slug: string): Promise<void> {
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .delete()
    .eq("slug", slug)
    .select("slug")
    .maybeSingle();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Product not found.");
}

export async function addBlog(blogInput: BlogInput): Promise<BlogPost> {
  const title = blogInput.title.trim();
  const category = blogInput.category.trim() || "Market Intelligence";
  const author = blogInput.author.trim() || "National Polymers Trading Desk";
  const excerpt = blogInput.excerpt.trim() || "New insight added via admin panel.";
  if (!title) throw new Error("Blog title is required.");

  const content = Array.isArray(blogInput.content)
    ? blogInput.content.map((paragraph) => paragraph.trim()).filter(Boolean)
    : normalizeArray(blogInput.content);
  const blog: BlogPost = {
    slug: toSlug(title),
    title,
    date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    readTime: "5 min read",
    status: blogInput.status === "draft" ? "draft" : "published",
    category,
    author,
    excerpt,
    content: content.length ? content : [excerpt],
    imageUrl: blogInput.imageUrl?.trim() ||
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    tags: normalizeArray(blogInput.tags).length ? normalizeArray(blogInput.tags) : [category],
  };

  await ensureCategory(category, "blog");
  const { data, error } = await getSupabaseAdmin()
    .from("blogs")
    .insert({
      slug: blog.slug,
      title: blog.title,
      date: blog.date,
      read_time: blog.readTime,
      status: blog.status ?? "published",
      category: blog.category,
      author: blog.author,
      excerpt: blog.excerpt,
      content: blog.content,
      image_url: blog.imageUrl,
      tags: blog.tags,
    })
    .select("*")
    .single();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Unable to create the blog post.");
  return toBlog(data);
}

export async function updateBlog(slug: string, blogInput: BlogInput): Promise<BlogPost> {
  const supabase = getSupabaseAdmin();
  const { data: existing, error: selectError } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  throwIfDatabaseError(selectError);
  if (!existing) throw new Error("Blog post not found.");

  const title = blogInput.title.trim();
  if (!title) throw new Error("Blog title is required.");
  const content = Array.isArray(blogInput.content)
    ? blogInput.content.map((paragraph) => paragraph.trim()).filter(Boolean)
    : normalizeArray(blogInput.content);
  if (!content.length) throw new Error("Blog content is required.");

  const updated: BlogPost = {
    ...toBlog(existing),
    title,
    category: blogInput.category.trim() || existing.category,
    author: blogInput.author.trim() || existing.author,
    excerpt: blogInput.excerpt.trim(),
    content,
    imageUrl: blogInput.imageUrl?.trim() || existing.image_url,
    tags: normalizeArray(blogInput.tags),
    status: blogInput.status === "draft" ? "draft" : "published",
  };
  if (!updated.excerpt) throw new Error("Blog excerpt is required.");

  await ensureCategory(updated.category, "blog");
  const { data, error } = await supabase
    .from("blogs")
    .update({
      title: updated.title,
      category: updated.category,
      author: updated.author,
      excerpt: updated.excerpt,
      content: updated.content,
      image_url: updated.imageUrl,
      tags: updated.tags,
      status: updated.status ?? "published",
    })
    .eq("slug", slug)
    .select("*")
    .single();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Unable to update the blog post.");
  return toBlog(data);
}

export async function deleteBlog(slug: string): Promise<void> {
  const { data, error } = await getSupabaseAdmin()
    .from("blogs")
    .delete()
    .eq("slug", slug)
    .select("slug")
    .maybeSingle();
  throwIfDatabaseError(error);
  if (!data) throw new Error("Blog post not found.");
}

const GRADES_STORAGE_PATH = "catalog/grades.json";

function mapGradeToRow(g: PolymerGrade) {
  return {
    id: g.id,
    brand: g.brand,
    origin: g.origin,
    category: g.category,
    sub_category: g.subCategory,
    grade: g.grade,
    application: g.application,
    mfi: g.mfi,
    density: g.density,
    flow_property_type: g.flowPropertyType || (g.category === "PET" ? "IV" : g.category === "PVC" ? "K-Value" : "MFR"),
    packaging: g.packaging || "Manufacturer-standard packaging, confirmed at quotation.",
    payment_terms:
      g.paymentTerms ||
      "TT 30% advance / 70% against shipping documents; LC at sight or 30–90 days; Open Account up to 90 days (subject to credit approval)",
    availability: g.availability || "Available on enquiry, subject to producer allocation.",
    status:
      g.status === "Verified"
        ? "Verified"
        : g.status === "Partially Verified"
        ? "Partially Verified"
        : "Pending",
    published: g.published !== false,
    tds_status: g.tdsStatus || (g.status === "Pending" ? "pending" : g.tdsUrl?.startsWith("http") ? "available" : "request"),
    tds_url: g.tdsUrl || null,
    va_content: g.vaContent || null,
    impact_strength: g.impactStrength || null,
    flexural_modulus: g.flexuralModulus || null,
    acetaldehyde: g.acetaldehyde || null,
    colour: g.colour || null,
    carrier_resin: g.carrierResin || null,
    additive_concentration: g.additiveConcentration || null,
    recommended_dosage: g.recommendedDosage || null,
    notes: g.notes || null,
  };
}

function normalizeGrade(raw: any): PolymerGrade {
  const status: "Verified" | "Partially Verified" | "Pending" =
    raw.status === "Verified"
      ? "Verified"
      : raw.status === "Partially Verified"
      ? "Partially Verified"
      : "Pending";
  const tdsUrl = raw.tds_url || raw.tdsUrl || undefined;
  const category = raw.category;
  return {
    id: raw.id,
    brand: raw.brand,
    origin: raw.origin,
    category,
    subCategory: raw.sub_category || raw.subCategory,
    grade: raw.grade,
    officialGradeName: raw.official_grade_name || raw.officialGradeName || undefined,
    application: raw.application,
    mfi: raw.mfi,
    density: raw.density,
    availability: raw.availability || "Available on enquiry, subject to producer allocation.",
    status,
    published: raw.published !== false,
    tdsUrl,
    tdsStatus:
      raw.tds_status ||
      raw.tdsStatus ||
      (status === "Pending"
        ? "pending"
        : tdsUrl && (tdsUrl.startsWith("http") || tdsUrl.endsWith(".pdf"))
        ? "available"
        : "request"),
    tdsRevision: raw.tds_revision || raw.tdsRevision || undefined,
    packaging: raw.packaging || "Manufacturer-standard packaging, confirmed at quotation.",
    paymentTerms:
      raw.payment_terms ||
      raw.paymentTerms ||
      "TT 30% advance / 70% against shipping documents; LC at sight or 30–90 days; Open Account up to 90 days (subject to credit approval)",
    flowPropertyType:
      raw.flow_property_type ||
      raw.flowPropertyType ||
      (category === "PET" ? "IV" : category === "PVC" ? "K-Value" : "MFR"),
    vaContent: raw.va_content || raw.vaContent || undefined,
    impactStrength: raw.impact_strength || raw.impactStrength || undefined,
    flexuralModulus: raw.flexural_modulus || raw.flexuralModulus || undefined,
    tensileModulus: raw.tensile_modulus || raw.tensileModulus || undefined,
    tensileStrength: raw.tensile_strength || raw.tensileStrength || undefined,
    acetaldehyde: raw.acetaldehyde || raw.acetaldehyde || undefined,
    colour: raw.colour || undefined,
    carrierResin: raw.carrier_resin || raw.carrierResin || undefined,
    additiveConcentration: raw.additive_concentration || raw.additiveConcentration || undefined,
    recommendedDosage: raw.recommended_dosage || raw.recommendedDosage || undefined,
    notes: raw.notes || undefined,
    ...(raw.product_slug || raw.productSlug ? { productSlug: raw.product_slug || raw.productSlug } : {}),
  };
}

export async function getAllGrades(options?: { includeArchived?: boolean }): Promise<PolymerGrade[]> {
  const supabase = getSupabaseAdmin();
  const includeArchived = Boolean(options?.includeArchived);
  const filterPublished = (list: PolymerGrade[]) =>
    includeArchived ? list : list.filter((g) => g.published !== false);

  // 1. Try reading from PostgreSQL 'grades' table if it exists
  try {
    const { data, error } = await (supabase as any).from("grades").select("*").order("brand");
    if (!error && Array.isArray(data) && data.length > 0) {
      return filterPublished(data.map(normalizeGrade));
    }
  } catch {
    // If table doesn't exist, proceed to Supabase Storage
  }

  // 2. Try reading from Supabase Storage
  try {
    const { data: downloadData, error: downloadError } = await supabase.storage
      .from("uploads")
      .download(GRADES_STORAGE_PATH);

    if (!downloadError && downloadData) {
      const text = await downloadData.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return filterPublished(parsed.map(normalizeGrade));
      }
    }
  } catch (err) {
    console.warn("Could not read grades from Supabase Storage, using catalog fallback:", err);
  }

  // 3. Fallback to hardcoded catalog
  return filterPublished(CANDIDATE_GRADES);
}

export async function getGradeById(id: string): Promise<PolymerGrade | null> {
  const grades = await getAllGrades();
  const lowerId = decodeURIComponent(id).toLowerCase().trim();
  return (
    grades.find(
      (g) =>
        g.id.toLowerCase() === lowerId ||
        g.grade.toLowerCase() === lowerId ||
        toSlug(g.grade) === lowerId ||
        `${toSlug(g.brand)}-${toSlug(g.grade)}` === lowerId,
    ) ?? null
  );
}

export async function addGrade(input: Omit<PolymerGrade, "id"> & { id?: string }): Promise<PolymerGrade> {
  const brand = input.brand?.trim();
  const grade = input.grade?.trim();
  const category = input.category || "PP";
  const subCategory = input.subCategory?.trim() || "General Grade";
  const mfi = input.mfi?.trim() || "N/A";
  const density = input.density?.trim() || "N/A";
  const application = input.application?.trim() || "General Processing";
  const origin = input.origin?.trim() || "Global Producer";

  if (!brand || !grade) {
    throw new Error("Brand and Grade code are required.");
  }

  const id = input.id?.trim() || `${toSlug(brand)}-${toSlug(grade)}`;
  const status: "Verified" | "Partially Verified" | "Pending" =
    input.status === "Verified"
      ? "Verified"
      : input.status === "Partially Verified"
      ? "Partially Verified"
      : "Pending";
  const newGrade: PolymerGrade = {
    id,
    brand,
    origin,
    category,
    subCategory,
    grade,
    officialGradeName: input.officialGradeName?.trim() || undefined,
    application,
    mfi,
    density,
    availability: input.availability?.trim() || "Available on enquiry, subject to producer allocation.",
    status,
    published: input.published !== false,
    tdsUrl: input.tdsUrl?.trim() || undefined,
    tdsStatus:
      input.tdsStatus ||
      (status === "Pending"
        ? "pending"
        : input.tdsUrl?.startsWith("http")
        ? "available"
        : "request"),
    tdsRevision: input.tdsRevision?.trim() || undefined,
    packaging: input.packaging?.trim() || "Manufacturer-standard packaging, confirmed at quotation.",
    paymentTerms:
      input.paymentTerms?.trim() ||
      "TT 30% advance / 70% against shipping documents; LC at sight or 30–90 days; Open Account up to 90 days (subject to credit approval)",
    flowPropertyType:
      input.flowPropertyType || (category === "PET" ? "IV" : category === "PVC" ? "K-Value" : "MFR"),
    tensileModulus: input.tensileModulus?.trim() || undefined,
    tensileStrength: input.tensileStrength?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
  };

  const existingGrades = await getAllGrades({ includeArchived: true });
  if (existingGrades.some((g) => g.id.toLowerCase() === id.toLowerCase() || (g.grade.toLowerCase() === grade.toLowerCase() && g.brand.toLowerCase() === brand.toLowerCase()))) {
    throw new Error(`A grade with code "${grade}" for ${brand} already exists.`);
  }

  const updatedGrades = [newGrade, ...existingGrades];

  // Persist to Supabase Storage
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(GRADES_STORAGE_PATH, Buffer.from(JSON.stringify(updatedGrades, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Failed to save grade to Supabase: ${error.message}`);
  }

  // Also try persisting to table if table exists
  try {
    await (supabase as any).from("grades").upsert(mapGradeToRow(newGrade));
  } catch {
    // Table may not exist yet
  }

  return newGrade;
}

export async function updateGrade(id: string, input: Partial<PolymerGrade>): Promise<PolymerGrade> {
  const existingGrades = await getAllGrades({ includeArchived: true });
  const index = existingGrades.findIndex((g) => g.id.toLowerCase() === id.toLowerCase());
  if (index === -1) {
    throw new Error("Grade not found.");
  }

  const current = existingGrades[index];
  const updated: PolymerGrade = {
    ...current,
    ...input,
    id: current.id,
    brand: input.brand?.trim() || current.brand,
    grade: input.grade?.trim() || current.grade,
    origin: input.origin?.trim() || current.origin,
    category: input.category || current.category,
    subCategory: input.subCategory?.trim() || current.subCategory,
    mfi: input.mfi?.trim() || current.mfi,
    density: input.density?.trim() || current.density,
    application: input.application?.trim() || current.application,
    availability: input.availability?.trim() || current.availability,
    status: input.status || current.status,
    published: input.published !== undefined ? Boolean(input.published) : current.published,
    tdsUrl: input.tdsUrl !== undefined ? input.tdsUrl?.trim() || undefined : current.tdsUrl,
    notes: input.notes !== undefined ? input.notes?.trim() || undefined : current.notes,
  };

  existingGrades[index] = updated;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(GRADES_STORAGE_PATH, Buffer.from(JSON.stringify(existingGrades, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Failed to update grade in Supabase: ${error.message}`);
  }

  try {
    await (supabase as any).from("grades").upsert(mapGradeToRow(updated));
  } catch {}

  return updated;
}

export async function deleteGrade(id: string): Promise<void> {
  const existingGrades = await getAllGrades({ includeArchived: true });
  const filtered = existingGrades.filter((g) => g.id.toLowerCase() !== id.toLowerCase());
  if (filtered.length === existingGrades.length) {
    throw new Error("Grade not found.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(GRADES_STORAGE_PATH, Buffer.from(JSON.stringify(filtered, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Failed to delete grade from Supabase: ${error.message}`);
  }

  try {
    await (supabase as any).from("grades").delete().eq("id", id);
  } catch {}
}

export async function saveAllGrades(grades: PolymerGrade[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(GRADES_STORAGE_PATH, Buffer.from(JSON.stringify(grades, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Failed to save grades to Supabase: ${error.message}`);
  }

  try {
    const tableRows = grades.map(mapGradeToRow);
    await (supabase as any).from("grades").upsert(tableRows, { onConflict: "id" });
  } catch {
    // Table may not exist yet
  }
}

export async function saveAllProducts(products: ProductDetail[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const productRows = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    category: p.category,
    tagline: p.tagline,
    description: p.description,
    overview: p.overview,
    specs: p.specs,
    sub_types: p.subTypes,
    applications: p.applications,
    packaging: p.packaging,
    image_url: p.imageUrl,
  }));
  const { error } = await supabase.from("products").upsert(productRows, { onConflict: "slug" });
  if (error) {
    throw new Error(`Failed to save products to Supabase: ${error.message}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TRADE SHOWS & EXHIBITIONS STORAGE & SYNC
// ─────────────────────────────────────────────────────────────────────────────

const EXHIBITIONS_STORAGE_PATH = "catalog/exhibitions.json";

export async function getAllExhibitions(): Promise<TradeShowEvent[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from("uploads")
      .download(EXHIBITIONS_STORAGE_PATH);

    if (error || !data) {
      return INITIAL_EXHIBITIONS;
    }

    const text = await data.text();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return parsed as TradeShowEvent[];
    }
    return INITIAL_EXHIBITIONS;
  } catch {
    return INITIAL_EXHIBITIONS;
  }
}

export async function saveAllExhibitions(events: TradeShowEvent[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(EXHIBITIONS_STORAGE_PATH, Buffer.from(JSON.stringify(events, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Failed to save exhibitions to Supabase: ${error.message}`);
  }
}

export async function createExhibition(input: Omit<TradeShowEvent, "id">): Promise<TradeShowEvent> {
  const existing = await getAllExhibitions();
  const id = `expo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newEvent: TradeShowEvent = {
    ...input,
    id,
  };
  const updated = [newEvent, ...existing];
  await saveAllExhibitions(updated);
  return newEvent;
}

export async function updateExhibition(
  id: string,
  updates: Partial<TradeShowEvent>
): Promise<TradeShowEvent | null> {
  const existing = await getAllExhibitions();
  const index = existing.findIndex((e) => e.id === id);
  if (index === -1) return null;

  existing[index] = { ...existing[index], ...updates };
  await saveAllExhibitions(existing);
  return existing[index];
}

export async function deleteExhibition(id: string): Promise<boolean> {
  const existing = await getAllExhibitions();
  const filtered = existing.filter((e) => e.id !== id);
  if (filtered.length === existing.length) return false;
  await saveAllExhibitions(filtered);
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// MANUFACTURERS & BRAND DIRECTORY STORAGE
// ─────────────────────────────────────────────────────────────────────────────

const MANUFACTURERS_STORAGE_PATH = "catalog/manufacturers.json";

function normalizeManufacturer(raw: any): BrandInfo {
  const categories = Array.isArray(raw.categories)
    ? raw.categories.map((c: unknown) => String(c).trim()).filter(Boolean)
    : typeof raw.categories === "string"
    ? raw.categories.split(",").map((c: string) => c.trim()).filter(Boolean)
    : [];

  return {
    id: String(raw.id || "").trim(),
    name: String(raw.name || "").trim(),
    fullName: String(raw.fullName || raw.name || "").trim(),
    origin: String(raw.origin || raw.productionOrigin || "International").trim(),
    hqOrigin: raw.hqOrigin ? String(raw.hqOrigin).trim() : undefined,
    productionOrigin: raw.productionOrigin ? String(raw.productionOrigin).trim() : undefined,
    categories,
    status: String(raw.status || "Refinery verified").trim(),
    description: String(raw.description || "").trim(),
    logoUrl: String(raw.logoUrl || "/images/logobg.png").trim(),
  };
}

export async function getAllManufacturers(): Promise<BrandInfo[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from("uploads")
      .download(MANUFACTURERS_STORAGE_PATH);

    if (error || !data) {
      return ALL_MANUFACTURER_BRANDS;
    }

    const parsed = JSON.parse(await data.text());
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(normalizeManufacturer);
    }
    return ALL_MANUFACTURER_BRANDS;
  } catch {
    return ALL_MANUFACTURER_BRANDS;
  }
}

export async function saveAllManufacturers(manufacturers: BrandInfo[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from("uploads")
    .upload(MANUFACTURERS_STORAGE_PATH, Buffer.from(JSON.stringify(manufacturers, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Failed to save manufacturers to Supabase: ${error.message}`);
  }
}

export async function createManufacturer(
  input: Omit<BrandInfo, "id"> & { id?: string }
): Promise<BrandInfo> {
  const name = input.name?.trim();
  const fullName = input.fullName?.trim() || name;
  if (!name) throw new Error("Manufacturer short name is required.");

  const existing = await getAllManufacturers();
  const id = input.id?.trim() || toSlug(name);

  if (existing.some((m) => m.id.toLowerCase() === id.toLowerCase() || m.name.toLowerCase() === name.toLowerCase())) {
    throw new Error(`Manufacturer "${name}" already exists.`);
  }

  const created = normalizeManufacturer({
    ...input,
    id,
    name,
    fullName,
  });

  await saveAllManufacturers([...existing, created]);
  return created;
}

export async function updateManufacturer(
  id: string,
  updates: Partial<BrandInfo>
): Promise<BrandInfo | null> {
  const existing = await getAllManufacturers();
  const index = existing.findIndex((m) => m.id.toLowerCase() === id.toLowerCase());
  if (index === -1) return null;

  const updated = normalizeManufacturer({
    ...existing[index],
    ...updates,
    id: existing[index].id,
  });

  existing[index] = updated;
  await saveAllManufacturers(existing);
  return updated;
}

export async function deleteManufacturer(id: string): Promise<boolean> {
  const existing = await getAllManufacturers();
  const filtered = existing.filter((m) => m.id.toLowerCase() !== id.toLowerCase());
  if (filtered.length === existing.length) return false;
  await saveAllManufacturers(filtered);
  return true;
}

import fs from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { PRODUCTS_DATA, type ProductDetail } from "../src/data/productsData";
import { CANDIDATE_GRADES, type PolymerGrade } from "../src/data/gradesCatalog";
import { buildCatalogWorkbook } from "../src/lib/catalog-excel";

loadEnvConfig(process.cwd());

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

async function loadGrades(): Promise<PolymerGrade[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from("uploads")
        .download("catalog/grades.json");

      if (!error && data) {
        const text = await data.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          console.log(`Loaded ${parsed.length} grades from Supabase Storage (catalog/grades.json)`);
          return parsed as PolymerGrade[];
        }
      }
    } catch (err) {
      console.warn("Could not load from storage, using local CANDIDATE_GRADES fallback:", err);
    }
  }
  console.log(`Using fallback CANDIDATE_GRADES (${CANDIDATE_GRADES.length} grades)`);
  return CANDIDATE_GRADES;
}

async function loadProducts(): Promise<ProductDetail[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from("uploads")
        .download("catalog/products.json");

      if (!error && data) {
        const text = await data.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          console.log(`Loaded ${parsed.length} products from Supabase Storage (catalog/products.json)`);
          return parsed as ProductDetail[];
        }
      }
    } catch (err) {
      console.warn("Could not load products from storage, using local PRODUCTS_DATA fallback:", err);
    }
  }
  console.log(`Using fallback PRODUCTS_DATA (${PRODUCTS_DATA.length} products)`);
  return PRODUCTS_DATA;
}

async function generateCatalogExcel() {
  console.log("Fetching live catalog data...");
  const [grades, products] = await Promise.all([loadGrades(), loadProducts()]);
  console.log(`\nCompiling Excel workbook for ${grades.length} grades and ${products.length} product families...`);

  const workbook = buildCatalogWorkbook(grades, products, "Prepared for Executive Review & QA Audit");

  const outputPath = path.resolve(process.cwd(), "National_Polymers_Product_Catalog_Review.xlsx");
  await workbook.xlsx.writeFile(outputPath);
  console.log(`\nWorkbook successfully created at:\n${outputPath}`);

  const updatedPath = path.resolve(process.cwd(), "National_Polymers_Product_Catalog_Review_Updated.xlsx");
  fs.copyFileSync(outputPath, updatedPath);
  console.log(`Synced copy to: ${updatedPath}`);

  const publicDir = path.resolve(process.cwd(), "public");
  if (fs.existsSync(publicDir)) {
    const publicPath = path.resolve(publicDir, "National_Polymers_Product_Catalog_Review.xlsx");
    fs.copyFileSync(outputPath, publicPath);
    console.log(`Copied for direct download to: ${publicPath}`);
  }
}

generateCatalogExcel().catch((err) => {
  console.error("Failed to generate Excel:", err);
  process.exit(1);
});

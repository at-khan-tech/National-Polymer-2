import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import type { PolymerGrade } from "../src/data/gradesCatalog";

loadEnvConfig(process.cwd());

async function run() {
  const masterPath = path.join(process.cwd(), "data", "master-plastic-grades.json");
  const raw = readFileSync(masterPath, "utf8");
  const parsed = JSON.parse(raw) as PolymerGrade[];

  // Deduplicate by id and normalize fields
  const map = new Map<string, PolymerGrade>();
  for (const g of parsed) {
    const status: "Verified" | "Partially Verified" | "Pending" =
      g.status === "Verified"
        ? "Verified"
        : g.status === "Partially Verified"
        ? "Partially Verified"
        : "Pending";
    const tdsUrl = g.tdsUrl?.trim() || undefined;
    const normalized: PolymerGrade = {
      ...g,
      published: g.published !== false,
      status,
      tdsUrl,
      tdsStatus:
        g.tdsStatus ||
        (status === "Pending"
          ? "pending"
          : tdsUrl && (tdsUrl.startsWith("http") || tdsUrl.endsWith(".pdf"))
          ? "available"
          : "request"),
      packaging: g.packaging || "Manufacturer-standard packaging, confirmed at quotation.",
      paymentTerms:
        g.paymentTerms ||
        "TT 30% advance / 70% against shipping documents; LC at sight or 30–90 days; Open Account up to 90 days (subject to credit approval)",
      flowPropertyType:
        g.flowPropertyType ||
        (g.category === "PET" ? "IV" : g.category === "PVC" ? "K-Value" : "MFR"),
    };
    map.set(normalized.id.toLowerCase(), normalized);
  }

  const candidateGrades = Array.from(map.values());
  const verifiedCount = candidateGrades.filter((g) => g.status === "Verified").length;
  const httpTdsCount = candidateGrades.filter((g) => g.tdsUrl?.startsWith("http")).length;

  console.log(`Loaded ${candidateGrades.length} unique grades from master-plastic-grades.json (${verifiedCount} Verified, ${httpTdsCount} direct PDF TDS links).`);

  // 1. Sync src/data/gradesCatalog.ts
  const gradesCatalogPath = path.join(process.cwd(), "src", "data", "gradesCatalog.ts");
  const existingCatalogContent = readFileSync(gradesCatalogPath, "utf8");
  const splitIdx = existingCatalogContent.indexOf("export const CANDIDATE_GRADES: PolymerGrade[] = [");
  if (splitIdx === -1) {
    throw new Error("Could not find CANDIDATE_GRADES declaration in gradesCatalog.ts");
  }

  const prefix = existingCatalogContent.substring(0, splitIdx);
  const newCandidateGradesCode = `export const CANDIDATE_GRADES: PolymerGrade[] = ${JSON.stringify(
    candidateGrades,
    null,
    2
  )};\n`;
  writeFileSync(gradesCatalogPath, prefix + newCandidateGradesCode, "utf8");
  console.log("Updated src/data/gradesCatalog.ts successfully!");

  // 2. Sync to Supabase Storage + Postgres (if available)
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    console.log("Connecting to Supabase at:", supabaseUrl);
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const storageBytes = Buffer.from(JSON.stringify(candidateGrades, null, 2), "utf8");
    const { error: uploadError } = await supabase.storage
      .from("uploads")
      .upload("catalog/grades.json", storageBytes, {
        contentType: "application/json",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Supabase Storage upload failed: ${uploadError.message}`);
    }
    console.log(`Successfully uploaded ${candidateGrades.length} grades to Supabase Storage (catalog/grades.json)!`);

    try {
      const tableRows = candidateGrades.map((g) => ({
        id: g.id,
        brand: g.brand,
        origin: g.origin,
        category: g.category,
        sub_category: g.subCategory,
        grade: g.grade,
        application: g.application,
        mfi: g.mfi,
        density: g.density,
        flow_property_type: g.flowPropertyType || "MFR",
        packaging: g.packaging || "25 kg PE bags",
        payment_terms: g.paymentTerms || "LC 30-90 days / TT on commercial terms",
        availability: g.availability,
        status: g.status,
        tds_status: g.tdsStatus || "request",
        tds_url: g.tdsUrl || null,
        notes: g.notes || null,
      }));

      const { error: upsertError } = await (supabase as any)
        .from("grades")
        .upsert(tableRows, { onConflict: "id" });

      if (upsertError) {
        console.warn("Postgres 'grades' table note:", upsertError.message);
      } else {
        console.log(`Successfully upserted ${tableRows.length} grades into Postgres 'grades' table!`);
      }
    } catch (err) {
      console.warn("Postgres table upsert skipped:", err);
    }
  } else {
    console.warn("Supabase credentials not available in environment; static catalog files updated.");
  }
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

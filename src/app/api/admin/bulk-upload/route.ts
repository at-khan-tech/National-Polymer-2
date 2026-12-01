import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import {
  getAllGrades,
  getAllProducts,
  saveAllGrades,
  saveAllProducts,
} from "@/lib/content-store";
import type { PolymerGrade } from "@/data/gradesCatalog";
import type { ProductDetail } from "@/data/productsData";

export const dynamic = "force-dynamic";

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// Clean string value from excel cell
function getCellString(val: any): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val).trim();
  if (typeof val === "object") {
    if (val.text) return String(val.text).trim();
    if (val.result) return String(val.result).trim();
    if (val.hyperlink) return String(val.hyperlink).trim();
  }
  return String(val).trim();
}

// Flexible header key matching
function findHeaderIndex(headers: string[], keywords: string[]): number {
  return headers.findIndex((h) => {
    const clean = h.toLowerCase().replace(/[^a-z0-9]/g, "");
    return keywords.some((kw) => clean.includes(kw.toLowerCase().replace(/[^a-z0-9]/g, "")));
  });
}

function getProductSlugForCategory(cat: string): string {
  const c = (cat || "").toUpperCase();
  if (c.includes("PP")) return "pp";
  if (c.includes("HDPE") || c.includes("LDPE") || c.includes("LLDPE") || c === "PE") return "pe";
  if (c.includes("PVC")) return "pvc";
  if (c.includes("PET")) return "pet";
  if (c.includes("PS")) return "ps";
  if (c.includes("EVA")) return "eva";
  if (c.includes("MASTERBATCH") || c.includes("ADDITIVE")) return "masterbatch-additives";
  if (c.includes("ENGINEERING") || c.includes("PC") || c.includes("ABS")) return "engineering-plastics";
  if (c.includes("RECYCLED")) return "recycled";
  if (c.includes("NEAR-PRIME")) return "near-prime";
  if (c.includes("OFF-GRADE")) return "off-grade";
  return c.toLowerCase();
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const action = (formData.get("action") as string) || "import"; // "preview" | "import"
    const mode = (formData.get("mode") as string) || "merge"; // "merge" | "replace"
    const targetOverride = (formData.get("target") as string) || "auto"; // "grades" | "products" | "auto"

    if (!file) {
      return NextResponse.json({ message: "No file provided for upload." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const workbook = new ExcelJS.Workbook();
    // Support xlsx and csv
    const isCsv = file.name.endsWith(".csv");
    if (isCsv) {
      // For csv, parse via string lines
      const csvText = buffer.toString("utf8");
      // Load csv into workbook or parse lines
      const stream = require("stream");
      const s = new stream.Readable();
      s.push(csvText);
      s.push(null);
      await workbook.csv.read(s);
    } else {
      await workbook.xlsx.load(buffer as any);
    }

    const isExplicitProducts = targetOverride === "products";

    if (!isExplicitProducts) {
      const parsedGrades: (PolymerGrade & { productSlug?: string })[] = [];
      const warnings: string[] = [];

      for (const sheet of workbook.worksheets) {
        if (!sheet || sheet.rowCount < 2) continue;

        const rawHeaders: string[] = [];
        sheet.getRow(1).eachCell({ includeEmpty: false }, (cell, colNumber) => {
          rawHeaders[colNumber] = getCellString(cell.value);
        });

        const brandIdx = findHeaderIndex(rawHeaders, ["brand", "refiner", "producer", "manufacturer"]);
        const gradeIdx = findHeaderIndex(rawHeaders, ["grade", "gradecode", "code", "sku"]);

        // If sheet doesn't have brand or grade columns, skip this sheet
        if (brandIdx === -1 && gradeIdx === -1) continue;

        const categoryIdx = findHeaderIndex(rawHeaders, ["polymercategory", "category"]);
        const subCategoryIdx = findHeaderIndex(rawHeaders, ["subcategory", "classification", "subtype", "materialtype"]);
        const originIdx = findHeaderIndex(rawHeaders, ["countryofproduction", "origincountry", "origin", "country"]);
        const flowTypeIdx = findHeaderIndex(rawHeaders, ["flowpropertytype"]);
        const mfiIdx = findHeaderIndex(rawHeaders, ["typicalflowproperty", "mfi", "mfr", "meltflow", "meltindex", "flowproperty"]);
        const densityIdx = findHeaderIndex(rawHeaders, ["typicaldensity", "density", "specificgravity"]);
        const appIdx = findHeaderIndex(rawHeaders, ["keytargetapplications", "typicalapplications", "application", "targetapplication", "usecase"]);
        const packagingIdx = findHeaderIndex(rawHeaders, ["packagingspec", "packaging"]);
        const paymentTermsIdx = findHeaderIndex(rawHeaders, ["paymentterms", "payment"]);
        const availIdx = findHeaderIndex(rawHeaders, ["stockavailability", "availability", "stock"]);
        const statusIdx = findHeaderIndex(rawHeaders, ["verificationstatus", "status"]);
        const tdsIdx = findHeaderIndex(rawHeaders, ["manufacturertdsreference", "tdslink", "tdsurl", "technicaldatasheet", "datasheet", "pdf"]);
        const vaIdx = findHeaderIndex(rawHeaders, ["vacontent", "vinylacetate"]);
        const impactIdx = findHeaderIndex(rawHeaders, ["impactstrength", "izodimpact", "charpyimpact"]);
        const flexuralIdx = findHeaderIndex(rawHeaders, ["flexuralmodulus", "flexural"]);
        const aaIdx = findHeaderIndex(rawHeaders, ["acetaldehyde", "aacontent"]);
        const colourIdx = findHeaderIndex(rawHeaders, ["colour", "color"]);
        const carrierIdx = findHeaderIndex(rawHeaders, ["carrierresin", "carrier"]);
        const additiveIdx = findHeaderIndex(rawHeaders, ["additiveconcentration", "additiveloading"]);
        const dosageIdx = findHeaderIndex(rawHeaders, ["recommendeddosage", "dosage"]);
        const notesIdx = findHeaderIndex(rawHeaders, ["technicalnotes", "notes", "remarks"]);
        const featuresIdx = findHeaderIndex(rawHeaders, ["productfeatures", "features", "feature"]);

        // Infer default category from sheet name if sheet is named e.g. "PP Homo", "HDPE Blow", etc.
        const sheetNameUpper = sheet.name.toUpperCase();
        let defaultCategory = "PP";
        if (sheetNameUpper.includes("HDPE")) defaultCategory = "HDPE";
        else if (sheetNameUpper.includes("LLDPE")) defaultCategory = "LLDPE";
        else if (sheetNameUpper.includes("LDPE")) defaultCategory = "LDPE";
        else if (sheetNameUpper.includes("PVC")) defaultCategory = "PVC";
        else if (sheetNameUpper.includes("PET")) defaultCategory = "PET";
        else if (sheetNameUpper.includes("PS")) defaultCategory = "PS";
        else if (sheetNameUpper.includes("EVA")) defaultCategory = "EVA";
        else if (sheetNameUpper.includes("MASTERBATCH")) defaultCategory = "Masterbatch";
        else if (sheetNameUpper.includes("RECYCLED")) defaultCategory = "Recycled";
        else if (sheetNameUpper.includes("ENGINEERING")) defaultCategory = "Engineering";

        for (let r = 2; r <= sheet.rowCount; r++) {
          const row = sheet.getRow(r);
          const brand = brandIdx !== -1 ? getCellString(row.getCell(brandIdx).value) : "";
          const gradeCode = gradeIdx !== -1 ? getCellString(row.getCell(gradeIdx).value) : "";

          if (!brand && !gradeCode) continue;

          if (!brand || !gradeCode) {
            warnings.push(`${sheet.name} Row ${r}: Skipped because Brand or Grade Code is missing.`);
            continue;
          }

          const rawCategory = categoryIdx !== -1 ? getCellString(row.getCell(categoryIdx).value) : "";
          const category = rawCategory || defaultCategory;
          const subCategory = (subCategoryIdx !== -1 ? getCellString(row.getCell(subCategoryIdx).value) : sheet.name) || sheet.name;
          const origin = (originIdx !== -1 ? getCellString(row.getCell(originIdx).value) : "Global") || "Global";
          const mfi = (mfiIdx !== -1 ? getCellString(row.getCell(mfiIdx).value) : "Technical Verification Pending") || "Technical Verification Pending";
          const density = (densityIdx !== -1 ? getCellString(row.getCell(densityIdx).value) : "Technical Verification Pending") || "Technical Verification Pending";
          const application = (appIdx !== -1 ? getCellString(row.getCell(appIdx).value) : "General Processing") || "General Processing";
          const packaging = (packagingIdx !== -1 ? getCellString(row.getCell(packagingIdx).value) : "") || (category === "PET" ? "1,100 kg jumbo bags" : "25 kg PE bags");
          const paymentTerms = (paymentTermsIdx !== -1 ? getCellString(row.getCell(paymentTermsIdx).value) : "") || "LC 30-90 days / TT on commercial terms";
          const rawFlowType = flowTypeIdx !== -1 ? getCellString(row.getCell(flowTypeIdx).value) : "";
          const flowPropertyType = (["MFR", "IV", "K-Value", "MVR"].includes(rawFlowType)
            ? rawFlowType
            : category === "PET"
            ? "IV"
            : category === "PVC"
            ? "K-Value"
            : "MFR") as PolymerGrade["flowPropertyType"];
          const availability = (availIdx !== -1 ? getCellString(row.getCell(availIdx).value) : "Availability on request") || "Availability on request";
          const rawStatus = statusIdx !== -1 ? getCellString(row.getCell(statusIdx).value) : "";
          const status: "Verified" | "Pending" =
            rawStatus.toLowerCase() === "verified" ? "Verified" : "Pending";

          let tdsUrl = tdsIdx !== -1 ? getCellString(row.getCell(tdsIdx).value) : "";
          if (tdsUrl && !tdsUrl.startsWith("http")) tdsUrl = "";

          const tdsStatus: PolymerGrade["tdsStatus"] =
            status === "Pending" ? "pending" : tdsUrl ? "available" : "request";

          const notesVal = notesIdx !== -1 ? getCellString(row.getCell(notesIdx).value) : "";
          const featuresVal = featuresIdx !== -1 ? getCellString(row.getCell(featuresIdx).value) : "";
          const combinedNotes = [notesVal, featuresVal ? `Features: ${featuresVal}` : ""].filter(Boolean).join(" ");

          const productSlug = getProductSlugForCategory(category);

          parsedGrades.push({
            id: `${toSlug(brand)}-${toSlug(gradeCode)}`,
            brand,
            grade: gradeCode,
            category: category as PolymerGrade["category"],
            subCategory,
            origin,
            flowPropertyType,
            mfi,
            density,
            application,
            packaging,
            paymentTerms,
            availability,
            status,
            tdsStatus,
            tdsUrl: tdsUrl || undefined,
            vaContent: (vaIdx !== -1 ? getCellString(row.getCell(vaIdx).value) : "") || undefined,
            impactStrength: (impactIdx !== -1 ? getCellString(row.getCell(impactIdx).value) : "") || undefined,
            flexuralModulus: (flexuralIdx !== -1 ? getCellString(row.getCell(flexuralIdx).value) : "") || undefined,
            acetaldehyde: (aaIdx !== -1 ? getCellString(row.getCell(aaIdx).value) : "") || undefined,
            colour: (colourIdx !== -1 ? getCellString(row.getCell(colourIdx).value) : "") || undefined,
            carrierResin: (carrierIdx !== -1 ? getCellString(row.getCell(carrierIdx).value) : "") || undefined,
            additiveConcentration: (additiveIdx !== -1 ? getCellString(row.getCell(additiveIdx).value) : "") || undefined,
            recommendedDosage: (dosageIdx !== -1 ? getCellString(row.getCell(dosageIdx).value) : "") || undefined,
            notes: combinedNotes || undefined,
            productSlug,
          });
        }
      }

      if (parsedGrades.length > 0 || targetOverride === "grades") {
        if (action === "preview") {
          return NextResponse.json({
            ok: true,
            target: "grades",
            totalRows: parsedGrades.length,
            validRows: parsedGrades.length,
            preview: parsedGrades.slice(0, 10),
            warnings,
          });
        }

        // Execute Commit
        const currentGrades = await getAllGrades();
        let finalGrades: PolymerGrade[] = [];
        let added = 0;
        let updated = 0;

        if (mode === "replace") {
          finalGrades = parsedGrades;
          added = parsedGrades.length;
        } else {
          // Merge mode: update if exists, append if new
          const map = new Map<string, PolymerGrade>();
          currentGrades.forEach((g) => map.set(g.id.toLowerCase(), g));

          parsedGrades.forEach((g) => {
            if (map.has(g.id.toLowerCase())) {
              map.set(g.id.toLowerCase(), { ...map.get(g.id.toLowerCase())!, ...g });
              updated++;
            } else {
              map.set(g.id.toLowerCase(), g);
              added++;
            }
          });

          finalGrades = Array.from(map.values());
        }

        await saveAllGrades(finalGrades);

        return NextResponse.json({
          ok: true,
          target: "grades",
          count: parsedGrades.length,
          added,
          updated,
          totalCatalogCount: finalGrades.length,
          message: `Successfully processed ${parsedGrades.length} polymer grades (${added} added, ${updated} updated) across all sheets. All linked to parent products.`,
        });
      }
    }

    // Otherwise Products Sheet
    const prodSheet =
      workbook.worksheets.find((w) => w.name.toLowerCase().includes("product")) ||
      workbook.worksheets[0];

    if (!prodSheet || prodSheet.rowCount < 2) {
      return NextResponse.json(
        { message: "No valid product data rows found in uploaded sheet." },
        { status: 400 }
      );
    }

    const rawHeaders: string[] = [];
    prodSheet.getRow(1).eachCell({ includeEmpty: false }, (cell, colNumber) => {
      rawHeaders[colNumber] = getCellString(cell.value);
    });

    const nameIdx = findHeaderIndex(rawHeaders, ["name", "product", "productname", "family"]);
    const slugIdx = findHeaderIndex(rawHeaders, ["slug", "urlslug", "code"]);
    const categoryIdx = findHeaderIndex(rawHeaders, ["category", "categorycode"]);
    const taglineIdx = findHeaderIndex(rawHeaders, ["tagline", "positioning"]);
    const descIdx = findHeaderIndex(rawHeaders, ["description", "fulldescription"]);
    const overviewIdx = findHeaderIndex(rawHeaders, ["overview", "features"]);
    const appIdx = findHeaderIndex(rawHeaders, ["application", "applications"]);
    const packIdx = findHeaderIndex(rawHeaders, ["packaging", "package"]);

    const parsedProducts: ProductDetail[] = [];
    const warnings: string[] = [];

    for (let r = 2; r <= prodSheet.rowCount; r++) {
      const row = prodSheet.getRow(r);
      const name = nameIdx !== -1 ? getCellString(row.getCell(nameIdx).value) : "";
      if (!name) continue;

      const slug = slugIdx !== -1 ? getCellString(row.getCell(slugIdx).value) : toSlug(name);
      const category = categoryIdx !== -1 ? getCellString(row.getCell(categoryIdx).value) : "Commodity Polymers";
      const tagline = taglineIdx !== -1 ? getCellString(row.getCell(taglineIdx).value) : "";
      const description = descIdx !== -1 ? getCellString(row.getCell(descIdx).value) : "";
      
      const rawOverview = overviewIdx !== -1 ? getCellString(row.getCell(overviewIdx).value) : "";
      const overview = rawOverview
        ? rawOverview.split(/[;\n]/).map((s) => s.trim()).filter(Boolean)
        : [];

      const rawApp = appIdx !== -1 ? getCellString(row.getCell(appIdx).value) : "";
      const applications = rawApp
        ? rawApp.split(/[;\n]/).map((s) => s.trim()).filter(Boolean)
        : [];

      const rawPack = packIdx !== -1 ? getCellString(row.getCell(packIdx).value) : "";
      const packaging = rawPack
        ? rawPack.split(/[;\n]/).map((s) => s.trim()).filter(Boolean)
        : ["25 kg PE Valve Bags", "1000 kg Jumbo Bags"];

      parsedProducts.push({
        name,
        slug: slug || toSlug(name),
        category: category || "Polymers",
        tagline: tagline || name,
        description: description || name,
        overview: overview.length > 0 ? overview : ["High mechanical integrity", "Consistent quality"],
        specs: [],
        subTypes: [],
        applications: applications.length > 0 ? applications : ["General Manufacturing"],
        packaging,
        imageUrl: "/images/Product/p1.png",
      });
    }

    if (action === "preview") {
      return NextResponse.json({
        ok: true,
        target: "products",
        totalRows: parsedProducts.length,
        validRows: parsedProducts.length,
        preview: parsedProducts.slice(0, 8),
        warnings,
      });
    }

    const currentProducts = await getAllProducts();
    let finalProducts: ProductDetail[] = [];
    let added = 0;
    let updated = 0;

    if (mode === "replace") {
      finalProducts = parsedProducts;
      added = parsedProducts.length;
    } else {
      const map = new Map<string, ProductDetail>();
      currentProducts.forEach((p) => map.set(p.slug.toLowerCase(), p));

      parsedProducts.forEach((p) => {
        if (map.has(p.slug.toLowerCase())) {
          const old = map.get(p.slug.toLowerCase())!;
          map.set(p.slug.toLowerCase(), {
            ...old,
            ...p,
            specs: old.specs.length > 0 ? old.specs : p.specs,
            subTypes: old.subTypes.length > 0 ? old.subTypes : p.subTypes,
          });
          updated++;
        } else {
          map.set(p.slug.toLowerCase(), p);
          added++;
        }
      });

      finalProducts = Array.from(map.values());
    }

    await saveAllProducts(finalProducts);

    return NextResponse.json({
      ok: true,
      target: "products",
      count: parsedProducts.length,
      added,
      updated,
      totalCatalogCount: finalProducts.length,
      message: `Successfully processed ${parsedProducts.length} product families (${added} added, ${updated} updated).`,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to process bulk upload file.";
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

import ExcelJS from "exceljs";
import { ALL_MANUFACTURER_BRANDS, type PolymerGrade } from "@/data/gradesCatalog";
import type { ProductDetail } from "@/data/productsData";

/**
 * Builds the standardized Master Excel workbook for the National Polymers product & grade catalog.
 * Shared by both the Admin Export API route and the CLI export script.
 */
export function buildCatalogWorkbook(
  grades: PolymerGrade[],
  products: ProductDetail[],
  subtitleLabel = "Official Management Review Export",
): ExcelJS.Workbook {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "National Polymers LLC FZ";
  workbook.lastModifiedBy = "National Polymers Management";
  workbook.created = new Date();
  workbook.modified = new Date();

  const navyFill: ExcelJS.Fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF0F172A" },
  };
  const blueFill: ExcelJS.Fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1E3A8A" },
  };
  const headerFontWhite: Partial<ExcelJS.Font> = {
    name: "Calibri",
    size: 11,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  const borderThin: Partial<ExcelJS.Borders> = {
    top: { style: "thin", color: { argb: "FFE2E8F0" } },
    left: { style: "thin", color: { argb: "FFE2E8F0" } },
    bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
    right: { style: "thin", color: { argb: "FFE2E8F0" } },
  };
  const zebraFill: ExcelJS.Fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF8FAFC" },
  };

  function applyTableStyling(sheet: ExcelJS.Worksheet, headerRowNumber = 1) {
    sheet.views = [{ state: "frozen", ySplit: headerRowNumber, showGridLines: true }];

    const headerRow = sheet.getRow(headerRowNumber);
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.fill = navyFill;
      cell.font = headerFontWhite;
      cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
      cell.border = borderThin;
    });

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber <= headerRowNumber) return;
      row.height = 24;
      const isEven = (rowNumber - headerRowNumber) % 2 === 0;

      row.eachCell({ includeEmpty: true }, (cell) => {
        if (isEven && !cell.fill) {
          cell.fill = zebraFill;
        }
        cell.border = borderThin;
        if (!cell.alignment) {
          cell.alignment = { vertical: "middle", horizontal: "left" };
        }
      });
    });

    sheet.columns.forEach((column) => {
      let maxLen = 10;
      if (column && column.eachCell) {
        column.eachCell({ includeEmpty: false }, (cell) => {
          const val = cell.value ? String(cell.value) : "";
          if (val.length > maxLen) {
            maxLen = Math.min(val.length, 65);
          }
        });
      }
      column.width = Math.max(maxLen + 4, 12);
    });
  }

  // 1. Polymer Grades Catalog (All independent technical & commercial columns)
  const gradesSheet = workbook.addWorksheet("Polymer Grades Catalog");
  gradesSheet.columns = [
    { header: "S.No", key: "sno", width: 8 },
    { header: "Brand / Refiner", key: "brand", width: 22 },
    { header: "Grade Code", key: "grade", width: 18 },
    { header: "Official Grade Name", key: "officialGradeName", width: 28 },
    { header: "Publication Status", key: "pubStatus", width: 18 },
    { header: "Polymer Category", key: "category", width: 16 },
    { header: "Subcategory / Classification", key: "subCategory", width: 28 },
    { header: "Country of Production", key: "origin", width: 18 },
    { header: "Flow Property Type", key: "flowPropertyType", width: 16 },
    { header: "Typical Flow Property (MFR / IV / K-Value)", key: "mfi", width: 28 },
    { header: "Typical Density (g/cm³)", key: "density", width: 24 },
    { header: "Key Target Applications", key: "application", width: 44 },
    { header: "Packaging Spec", key: "packaging", width: 26 },
    { header: "Payment Terms", key: "paymentTerms", width: 36 },
    { header: "Stock Availability", key: "availability", width: 24 },
    { header: "Verification Status", key: "status", width: 20 },
    { header: "Direct TDS PDF?", key: "hasTds", width: 15 },
    { header: "Manufacturer TDS Reference", key: "tdsUrl", width: 42 },
    { header: "VA Content / Carrier", key: "vaOrCarrier", width: 20 },
    { header: "Impact / Modulus / AA & Colour", key: "extraSpecs", width: 40 },
    { header: "Technical Notes / Remarks", key: "notes", width: 46 },
  ];

  grades.forEach((g, idx) => {
    const hasHttpTds = Boolean(g.tdsUrl && g.tdsUrl.startsWith("http"));
    const statusValue =
      g.status === "Verified"
        ? "Verified"
        : g.status === "Partially Verified"
        ? "Partially Verified"
        : "Pending";
    const pubStatusValue = g.published === false ? "Archived (Internal)" : "Published";
    const flowType =
      g.flowPropertyType ||
      (g.category === "PET" ? "IV" : g.category === "PVC" ? "K-Value" : "MFR");

    const vaOrCarrier =
      g.vaContent ||
      [g.carrierResin ? `Carrier: ${g.carrierResin}` : "", g.recommendedDosage ? `Dosage: ${g.recommendedDosage}` : ""]
        .filter(Boolean)
        .join(" | ");

    const extraSpecs = [
      g.impactStrength ? `Impact: ${g.impactStrength}` : "",
      g.tensileModulus ? `Tensile Modulus: ${g.tensileModulus}` : "",
      g.tensileStrength ? `Tensile Strength: ${g.tensileStrength}` : "",
      g.flexuralModulus ? `Flexural Modulus: ${g.flexuralModulus}` : "",
      g.acetaldehyde ? `AA: ${g.acetaldehyde}` : "",
      g.colour ? `Colour: ${g.colour}` : "",
      g.additiveConcentration ? `Additive Conc: ${g.additiveConcentration}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    const row = gradesSheet.addRow({
      sno: idx + 1,
      brand: g.brand,
      grade: g.grade,
      officialGradeName: g.officialGradeName || g.grade,
      pubStatus: pubStatusValue,
      category: g.category,
      subCategory: g.subCategory,
      origin: g.origin,
      flowPropertyType: flowType,
      mfi: g.mfi || "Specification on Request",
      density: g.density || "Specification on Request",
      application: g.application,
      packaging: g.packaging || "Manufacturer-standard packaging, confirmed at quotation.",
      paymentTerms:
        g.paymentTerms ||
        "TT 30% advance / 70% against shipping documents; LC at sight or 30–90 days; Open Account up to 90 days (subject to credit approval)",
      availability: g.availability || "Available on enquiry, subject to producer allocation.",
      status: statusValue,
      hasTds: hasHttpTds ? "YES" : "NO",
      tdsUrl: hasHttpTds
        ? g.tdsUrl
        : statusValue === "Pending"
        ? "Internal / Held Pending Documentation"
        : "Available on Trade Desk Request",
      vaOrCarrier: vaOrCarrier || "",
      extraSpecs: extraSpecs || "",
      notes: g.notes || "",
    });

    row.getCell("sno").alignment = { vertical: "middle", horizontal: "center" };
    const gradeCell = row.getCell("grade");
    gradeCell.font = { name: "Consolas", bold: true, size: 10, color: { argb: "FF0F172A" } };
    gradeCell.alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("category").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("flowPropertyType").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("mfi").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("density").alignment = { vertical: "middle", horizontal: "center" };

    const statusCell = row.getCell("status");
    statusCell.alignment = { vertical: "middle", horizontal: "center" };
    if (statusValue === "Verified") {
      statusCell.font = { bold: true, color: { argb: "FF047857" } };
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECFDF5" } };
    } else {
      statusCell.font = { bold: true, color: { argb: "FFB45309" } };
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFBEB" } };
    }

    const hasTdsCell = row.getCell("hasTds");
    hasTdsCell.alignment = { vertical: "middle", horizontal: "center" };
    if (hasHttpTds) {
      hasTdsCell.font = { bold: true, color: { argb: "FF047857" } };
      hasTdsCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECFDF5" } };
    } else {
      hasTdsCell.font = { color: { argb: "FF94A3B8" } };
    }

    if (hasHttpTds && g.tdsUrl) {
      const linkCell = row.getCell("tdsUrl");
      linkCell.value = {
        text: g.tdsUrl,
        hyperlink: g.tdsUrl,
      };
      linkCell.font = { color: { argb: "FF2563EB" }, underline: true, bold: false };
    }
  });

  applyTableStyling(gradesSheet, 1);
  gradesSheet.autoFilter = { from: "A1", to: "U1" };

  // 2. Product Families Overview
  const productsSheet = workbook.addWorksheet("Product Families Overview");
  productsSheet.columns = [
    { header: "S.No", key: "sno", width: 8 },
    { header: "Product Family Name", key: "name", width: 30 },
    { header: "URL Slug", key: "slug", width: 14 },
    { header: "Category Code", key: "category", width: 16 },
    { header: "Market Positioning Tagline", key: "tagline", width: 38 },
    { header: "Standard Subtypes", key: "gradeCount", width: 18 },
    { header: "Product Image Path", key: "imageUrl", width: 28 },
    { header: "Key Features & Commercial Strengths", key: "overview", width: 55 },
    { header: "Full Detailed Technical Description", key: "description", width: 65 },
  ];

  products.forEach((p, idx) => {
    const overviewBullets = Array.isArray(p.overview) ? p.overview.map((pt) => `• ${pt}`).join("\n") : "";
    const row = productsSheet.addRow({
      sno: idx + 1,
      name: p.name,
      slug: p.slug,
      category: p.category,
      tagline: p.tagline,
      gradeCount: p.subTypes ? p.subTypes.length : 0,
      imageUrl: p.imageUrl,
      overview: overviewBullets,
      description: p.description,
    });

    row.getCell("sno").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("slug").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("category").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("gradeCount").alignment = { vertical: "middle", horizontal: "center" };
    row.getCell("overview").alignment = { vertical: "top", horizontal: "left", wrapText: true };
    row.getCell("description").alignment = { vertical: "top", horizontal: "left", wrapText: true };
    row.height = 75;
  });

  applyTableStyling(productsSheet, 1);
  productsSheet.autoFilter = { from: "A1", to: "I1" };

  // 3. Standard Processing Specs
  const specsSheet = workbook.addWorksheet("Standard Processing Specs");
  specsSheet.columns = [
    { header: "S.No", key: "sno", width: 8 },
    { header: "Polymer Family", key: "family", width: 26 },
    { header: "Grade Classification", key: "name", width: 32 },
    { header: "Flow Spec", key: "mfi", width: 22 },
    { header: "Density Spec (g/cm³)", key: "density", width: 20 },
    { header: "Target Application & Processing Guidance", key: "useCase", width: 50 },
  ];

  let specIdx = 1;
  products.forEach((p) => {
    if (Array.isArray(p.subTypes)) {
      p.subTypes.forEach((sub) => {
        const row = specsSheet.addRow({
          sno: specIdx++,
          family: p.name,
          name: sub.name,
          mfi: sub.mfi,
          density: sub.density,
          useCase: sub.useCase,
        });
        row.getCell("sno").alignment = { vertical: "middle", horizontal: "center" };
        row.getCell("mfi").alignment = { vertical: "middle", horizontal: "center" };
        row.getCell("density").alignment = { vertical: "middle", horizontal: "center" };
      });
    }
  });

  applyTableStyling(specsSheet, 1);
  specsSheet.autoFilter = { from: "A1", to: "F1" };

  // 4. Physical & Chemical Specs
  const testSheet = workbook.addWorksheet("Physical & Chemical Specs");
  testSheet.columns = [
    { header: "S.No", key: "sno", width: 8 },
    { header: "Polymer Family", key: "family", width: 26 },
    { header: "Test Property / Parameter", key: "property", width: 34 },
    { header: "Standard Value / Compliance Specification", key: "value", width: 50 },
  ];

  let testIdx = 1;
  products.forEach((p) => {
    if (Array.isArray(p.specs)) {
      p.specs.forEach((sp) => {
        const row = testSheet.addRow({
          sno: testIdx++,
          family: p.name,
          property: sp.property,
          value: sp.value,
        });
        row.getCell("sno").alignment = { vertical: "middle", horizontal: "center" };
      });
    }
  });

  applyTableStyling(testSheet, 1);
  testSheet.autoFilter = { from: "A1", to: "D1" };

  // 5. Catalog Executive Summary
  const summarySheet = workbook.addWorksheet("Catalog Executive Summary");
  summarySheet.views = [{ showGridLines: true }];

  summarySheet.mergeCells("A1:E1");
  const titleCell = summarySheet.getCell("A1");
  titleCell.value = "NATIONAL POLYMERS LLC FZ — TECHNICAL PRODUCT CATALOG SUMMARY";
  titleCell.font = { name: "Calibri", size: 13, bold: true, color: { argb: "FFFFFFFF" } };
  titleCell.fill = blueFill;
  titleCell.alignment = { vertical: "middle", horizontal: "center" };
  summarySheet.getRow(1).height = 36;

  summarySheet.mergeCells("A2:E2");
  const subCell = summarySheet.getCell("A2");
  subCell.value = `Export Date: ${new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })} | ${subtitleLabel}`;
  subCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF475569" } };
  subCell.alignment = { vertical: "middle", horizontal: "center" };
  summarySheet.getRow(2).height = 22;

  const publishedGradesList = grades.filter((g) => g.published !== false);
  const totalGrades = grades.length;
  const totalFamilies = products.length;
  const gradesWithTds = publishedGradesList.filter((g) => Boolean(g.tdsUrl && g.tdsUrl.startsWith("http"))).length;
  const verifiedGrades = publishedGradesList.filter((g) => g.status === "Verified").length;
  const partiallyVerifiedGrades = publishedGradesList.filter((g) => g.status === "Partially Verified").length;

  const kpis = [
    { label: `Total Grades (${publishedGradesList.length} Published / ${totalGrades - publishedGradesList.length} Internal)`, val: totalGrades, col: "A" },
    { label: "Polymer Families", val: totalFamilies, col: "B" },
    { label: `Verified (${partiallyVerifiedGrades} Partially Verified)`, val: verifiedGrades, col: "C" },
    { label: "Direct PDF TDS Links", val: gradesWithTds, col: "D" },
    { label: "Manufacturer Partners", val: ALL_MANUFACTURER_BRANDS.length, col: "E" },
  ];

  summarySheet.getRow(4).height = 20;
  summarySheet.getRow(5).height = 32;

  kpis.forEach((kpi) => {
    const lblCell = summarySheet.getCell(`${kpi.col}4`);
    lblCell.value = kpi.label;
    lblCell.font = { size: 9, bold: true, color: { argb: "FF64748B" } };
    lblCell.alignment = { vertical: "middle", horizontal: "center" };
    lblCell.fill = zebraFill;
    lblCell.border = borderThin;

    const valCell = summarySheet.getCell(`${kpi.col}5`);
    valCell.value = kpi.val;
    valCell.font = { size: 18, bold: true, color: { argb: "FF0F172A" } };
    valCell.alignment = { vertical: "middle", horizontal: "center" };
    valCell.fill = zebraFill;
    valCell.border = borderThin;
  });

  const categoryCounts: Record<string, number> = {};
  grades.forEach((g) => {
    const cat = g.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  summarySheet.mergeCells("A7:B7");
  const catHeader = summarySheet.getCell("A7");
  catHeader.value = "Polymer Family Distribution";
  catHeader.font = headerFontWhite;
  catHeader.fill = navyFill;
  catHeader.alignment = { vertical: "middle", horizontal: "left" };
  summarySheet.getRow(7).height = 24;

  let catRowIdx = 8;
  Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, count]) => {
      summarySheet.getCell(`A${catRowIdx}`).value = cat;
      summarySheet.getCell(`A${catRowIdx}`).border = borderThin;
      summarySheet.getCell(`A${catRowIdx}`).font = { bold: true };

      summarySheet.getCell(`B${catRowIdx}`).value = `${count} grades (${((count / totalGrades) * 100).toFixed(1)}%)`;
      summarySheet.getCell(`B${catRowIdx}`).border = borderThin;
      summarySheet.getCell(`B${catRowIdx}`).alignment = { horizontal: "right" };
      summarySheet.getRow(catRowIdx).height = 20;
      catRowIdx++;
    });

  const brandCounts: Record<string, number> = {};
  grades.forEach((g) => {
    const b = g.brand || "Other";
    brandCounts[b] = (brandCounts[b] || 0) + 1;
  });

  summarySheet.mergeCells("D7:E7");
  const brandHeader = summarySheet.getCell("D7");
  brandHeader.value = "Manufacturer / Refiner Allocations";
  brandHeader.font = headerFontWhite;
  brandHeader.fill = navyFill;
  brandHeader.alignment = { vertical: "middle", horizontal: "left" };

  let brandRowIdx = 8;
  Object.entries(brandCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([b, count]) => {
      summarySheet.getCell(`D${brandRowIdx}`).value = b;
      summarySheet.getCell(`D${brandRowIdx}`).border = borderThin;
      summarySheet.getCell(`D${brandRowIdx}`).font = { bold: true };

      summarySheet.getCell(`E${brandRowIdx}`).value = `${count} grades (${((count / totalGrades) * 100).toFixed(1)}%)`;
      summarySheet.getCell(`E${brandRowIdx}`).border = borderThin;
      summarySheet.getCell(`E${brandRowIdx}`).alignment = { horizontal: "right" };
      summarySheet.getRow(brandRowIdx).height = 20;
      brandRowIdx++;
    });

  summarySheet.columns = [
    { width: 28 },
    { width: 22 },
    { width: 8 },
    { width: 28 },
    { width: 24 },
  ];

  return workbook;
}

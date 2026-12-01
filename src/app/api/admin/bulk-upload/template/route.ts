import { NextResponse } from "next/server";
import ExcelJS from "exceljs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "grades";

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "National Polymers LLC FZ";
    workbook.created = new Date();

    const navyFill: ExcelJS.Fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0F172A" },
    };
    const headerFont: Partial<ExcelJS.Font> = {
      name: "Calibri",
      size: 11,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    const zebraFill: ExcelJS.Fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF8FAFC" },
    };
    const borderThin: Partial<ExcelJS.Borders> = {
      top: { style: "thin", color: { argb: "FFE2E8F0" } },
      left: { style: "thin", color: { argb: "FFE2E8F0" } },
      bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
      right: { style: "thin", color: { argb: "FFE2E8F0" } },
    };

    if (type === "products") {
      const sheet = workbook.addWorksheet("Products Template");
      sheet.columns = [
        { header: "Product Family Name", key: "name", width: 28 },
        { header: "URL Slug", key: "slug", width: 18 },
        { header: "Category Code", key: "category", width: 24 },
        { header: "Market Positioning Tagline", key: "tagline", width: 40 },
        { header: "Full Detailed Technical Description", key: "description", width: 50 },
        { header: "Key Features (semicolon separated ;)", key: "overview", width: 45 },
        { header: "Key Applications (semicolon separated ;)", key: "applications", width: 40 },
        { header: "Standard Packaging (semicolon separated ;)", key: "packaging", width: 35 },
      ];

      // Example rows
      sheet.addRow({
        name: "Polypropylene (PP)",
        slug: "pp",
        category: "Commodity Thermoplastics",
        tagline: "Prime, Near-Prime & Off-Grade PP Homopolymer, Copolymer & Random Copolymer",
        description: "Polypropylene is a versatile thermoplastic polymer offering superior chemical resistance...",
        overview: "Homo Polymer (PP Homo): High stiffness; Block Copolymer: High impact; Random Copolymer: High clarity",
        applications: "Woven sacks; Packaging films; Injection moulding; Automotive components",
        packaging: "25 kg PP Valve Bags; 1000 kg FIBC Jumbo Bags; Bulk Container Liners",
      });

      const headerRow = sheet.getRow(1);
      headerRow.height = 26;
      headerRow.eachCell((cell) => {
        cell.fill = navyFill;
        cell.font = headerFont;
        cell.alignment = { vertical: "middle", horizontal: "center" };
      });

      sheet.views = [{ state: "frozen", ySplit: 1, showGridLines: true }];

      const buffer = await workbook.xlsx.writeBuffer();
      return new Response(buffer as any, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="National_Polymers_Products_Upload_Template.xlsx"',
        },
      });
    }

    // Default: Grades Template
    const sheet = workbook.addWorksheet("Grades Upload Template");
    sheet.columns = [
      { header: "Brand / Refiner", key: "brand", width: 22 },
      { header: "Grade Code", key: "grade", width: 18 },
      { header: "Polymer Category", key: "category", width: 16 },
      { header: "Subcategory / Classification", key: "subCategory", width: 26 },
      { header: "Country of Production", key: "origin", width: 18 },
      { header: "Flow Property Type", key: "flowPropertyType", width: 16 },
      { header: "Typical Flow Property", key: "mfi", width: 26 },
      { header: "Typical Density", key: "density", width: 22 },
      { header: "Key Target Applications", key: "application", width: 38 },
      { header: "Packaging Spec", key: "packaging", width: 20 },
      { header: "Payment Terms", key: "paymentTerms", width: 30 },
      { header: "Stock Availability", key: "availability", width: 22 },
      { header: "Verification Status", key: "status", width: 18 },
      { header: "Technical Notes / Remarks", key: "notes", width: 38 },
      { header: "Manufacturer TDS Reference", key: "tdsUrl", width: 45 },
    ];

    // Example sample rows
    sheet.addRow({
      brand: "APC",
      grade: "H312",
      category: "PP",
      subCategory: "PP Homopolymer",
      origin: "Saudi Arabia",
      flowPropertyType: "MFR",
      mfi: "3.4 g/10 min (230°C / 2.16 kg)",
      density: "0.905 g/cm³",
      application: "Raffia / Monofilaments / Strapping",
      packaging: "25 kg PE bags",
      paymentTerms: "LC 30-90 days / TT on commercial terms",
      availability: "Availability on request",
      status: "Verified",
      notes: "Low Water Carry-Over, Good Processability",
      tdsUrl: "https://advancedpetrochem.com/wp-content/uploads/2026/05/Advanced-TDS-PP-H312.pdf",
    });

    sheet.addRow({
      brand: "Wankai",
      grade: "WK-801",
      category: "PET",
      subCategory: "Bottle Grade",
      origin: "China",
      flowPropertyType: "IV",
      mfi: "0.800 ± 0.015 dL/g",
      density: "1.380 g/cm³",
      application: "Water bottles, still beverage packaging, food containers",
      packaging: "1,100 kg jumbo bags",
      paymentTerms: "LC 30-90 days / TT on commercial terms",
      availability: "Availability on request",
      status: "Verified",
      notes: "Ref: https://wkaiglobal.com/blogs/discover-wankai-bottle-grade-pet-resin-product-grades-and-applications",
      tdsUrl: "",
    });

    sheet.addRow({
      brand: "Formosa Plastics USA",
      grade: "2510W",
      category: "PP",
      subCategory: "PP Impact Copolymer",
      origin: "USA",
      flowPropertyType: "MFR",
      mfi: "10.0 g/10 min (230°C / 2.16 kg)",
      density: "0.900 g/cm³",
      application: "Washing machine tubs, luggage shells, durable industrial totes",
      packaging: "25 kg PE bags",
      paymentTerms: "LC 30-90 days / TT on commercial terms",
      availability: "Availability on request",
      status: "Pending",
      notes: "Technical verification pending from manufacturer TDS.",
      tdsUrl: "",
    });

    const headerRow = sheet.getRow(1);
    headerRow.height = 26;
    headerRow.eachCell((cell) => {
      cell.fill = navyFill;
      cell.font = headerFont;
      cell.alignment = { vertical: "middle", horizontal: "center" };
    });

    sheet.views = [{ state: "frozen", ySplit: 1, showGridLines: true }];

    const buffer = await workbook.xlsx.writeBuffer();
    return new Response(buffer as any, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="National_Polymers_Grades_Upload_Template.xlsx"',
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to generate template.";
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

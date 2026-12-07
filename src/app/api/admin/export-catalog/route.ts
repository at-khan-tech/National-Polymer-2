import { NextResponse } from "next/server";
import { getAllGrades, getAllProducts } from "@/lib/content-store";
import { buildCatalogWorkbook } from "@/lib/catalog-excel";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [grades, products] = await Promise.all([
      getAllGrades({ includeArchived: true }),
      getAllProducts(),
    ]);

    const workbook = buildCatalogWorkbook(grades, products, "Official Management Review Export");
    const buffer = await workbook.xlsx.writeBuffer();

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="National_Polymers_Product_Catalog_Review.xlsx"',
      },
    });
  } catch (error) {
    console.error("Export catalog error:", error);
    return NextResponse.json({ error: "Failed to generate Excel catalog" }, { status: 500 });
  }
}

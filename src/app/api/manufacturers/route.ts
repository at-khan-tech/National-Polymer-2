import { NextResponse } from "next/server";
import { getAllManufacturers } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const manufacturers = await getAllManufacturers();
    return NextResponse.json({ manufacturers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load manufacturers.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

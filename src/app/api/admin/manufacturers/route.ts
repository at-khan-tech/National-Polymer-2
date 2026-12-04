import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllManufacturers, createManufacturer } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const manufacturers = await getAllManufacturers();
    return NextResponse.json({ ok: true, manufacturers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load manufacturers.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const created = await createManufacturer(body);
    return NextResponse.json(
      { ok: true, manufacturer: created, message: `Manufacturer ${created.name} added successfully.` },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create manufacturer.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

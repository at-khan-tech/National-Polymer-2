import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { updateManufacturer, deleteManufacturer } from "@/lib/content-store";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteProps) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updateManufacturer(id, body);
    if (!updated) {
      return NextResponse.json({ message: "Manufacturer not found." }, { status: 404 });
    }
    return NextResponse.json({
      ok: true,
      manufacturer: updated,
      message: `Manufacturer ${updated.name} updated successfully.`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update manufacturer.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: RouteProps) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Admin sign-in is required." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const deleted = await deleteManufacturer(id);
    if (!deleted) {
      return NextResponse.json({ message: "Manufacturer not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, message: "Manufacturer removed successfully." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete manufacturer.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

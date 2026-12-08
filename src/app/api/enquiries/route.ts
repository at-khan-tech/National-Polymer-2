import crypto from "node:crypto";
import { NextResponse } from "next/server";

import { getAllProducts } from "@/lib/content-store";
import { getSupabaseAdmin, throwIfDatabaseError } from "@/lib/supabase";

function generateRfqReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const codePart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `NP-RFQ-${datePart}-${codePart}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function requiredText(value: unknown, maximumLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maximumLength;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid enquiry details." }, { status: 400 });
  }

  if (
    !isRecord(body) ||
    !requiredText(body.fullName, 120) ||
    !requiredText(body.companyName, 160) ||
    !requiredText(body.email, 254) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email).trim()) ||
    !requiredText(body.phone, 40)
  ) {
    return NextResponse.json({ message: "Please provide valid contact details (Name, Company, Email, Phone)." }, { status: 400 });
  }

  try {
    const rawSlug = typeof body.productSlug === "string" ? body.productSlug.trim() : "";
    const allProducts = await getAllProducts();
    const product = allProducts.find((item) => item.slug === rawSlug);

    const productSlug = product ? product.slug : "general-inquiry";
    const productName = product ? product.name : "General Commercial Inquiry";

    const destinationPort =
      typeof body.destinationPort === "string" && body.destinationPort.trim()
        ? body.destinationPort.trim()
        : "Dubai Trading Desk / Direct";

    const country =
      typeof body.country === "string" && body.country.trim()
        ? body.country.trim()
        : "UAE / International";

    const grade =
      typeof body.grade === "string" && body.grade.trim()
        ? body.grade.trim()
        : "Standard Grade / Inquire";

    const volume =
      typeof body.volume === "string" && body.volume.trim()
        ? body.volume.trim()
        : "Direct Consultation";

    const packaging =
      typeof body.packaging === "string" && body.packaging.trim()
        ? body.packaging.trim()
        : "Standard Export Bags / Bulk";

    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    const incoterm =
      typeof body.incoterm === "string" && body.incoterm.trim()
        ? body.incoterm.trim()
        : "CIF";

    const formattedPort = incoterm && !destinationPort.toLowerCase().includes(incoterm.toLowerCase())
      ? `${destinationPort} [${incoterm}]`
      : destinationPort;

    const referenceNumber = generateRfqReference();
    const formattedNotes = [
      `RFQ Ref: ${referenceNumber}`,
      incoterm ? `Preferred Incoterm: ${incoterm}` : "",
      notes,
    ]
      .filter(Boolean)
      .join("\n");

    const { data: insertedRow, error } = await getSupabaseAdmin()
      .from("enquiries")
      .insert({
        full_name: body.fullName.trim(),
        company_name: body.companyName.trim(),
        email: body.email.trim(),
        phone: body.phone.trim(),
        destination_port: formattedPort,
        country: country,
        product_slug: productSlug,
        product_name: productName,
        grade: grade,
        volume: volume,
        packaging: packaging,
        notes: formattedNotes,
        status: "new",
      })
      .select("id")
      .single();
    throwIfDatabaseError(error);

    // Optional email dispatch (Resend API) and/or notification webhook
    const recipientEmails = (process.env.RFQ_NOTIFICATION_EMAIL || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const resendApiKey = process.env.RESEND_API_KEY?.trim();

    if (resendApiKey) {
      const fromAddress =
        process.env.RFQ_FROM_EMAIL?.trim() || "National Polymers RFQ <onboarding@resend.dev>";

      // 1. Admin / Trading Desk notification to designated recipients
      if (recipientEmails.length > 0) {
        try {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: fromAddress,
              to: recipientEmails,
              reply_to: body.email.trim(),
              subject: `[${referenceNumber}] New RFQ: ${grade} (${productName}) — ${body.companyName.trim()}`,
              html: `
                <h2>New Polymer RFQ / Enquiry (${escapeHtml(referenceNumber)})</h2>
                <p><strong>Enquiry Reference:</strong> ${escapeHtml(referenceNumber)}</p>
                <p><strong>Company:</strong> ${escapeHtml(body.companyName.trim())}</p>
                <p><strong>Contact:</strong> ${escapeHtml(body.fullName.trim())} (${escapeHtml(body.email.trim())} / ${escapeHtml(body.phone.trim())})</p>
                <p><strong>Product Family:</strong> ${escapeHtml(productName)}</p>
                <p><strong>Grade:</strong> ${escapeHtml(grade)}</p>
                <p><strong>Volume:</strong> ${escapeHtml(volume)}</p>
                <p><strong>Packaging:</strong> ${escapeHtml(packaging)}</p>
                <p><strong>Destination:</strong> ${escapeHtml(formattedPort)}, ${escapeHtml(country)}</p>
                <p><strong>Notes:</strong><br/>${escapeHtml(notes || "—").replace(/\n/g, "<br/>")}</p>
              `,
            }),
          }).catch(() => {});
        } catch {
          // Non-blocking email notification
        }
      }

      // 2. Customer acknowledgement email with enquiry reference number
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [body.email.trim()],
            subject: `RFQ Acknowledgement (${referenceNumber}) — National Polymers FZ LLC`,
            html: `
              <h2>Thank You for Your Enquiry — National Polymers FZ LLC</h2>
              <p>Dear ${escapeHtml(body.fullName.trim())},</p>
              <p>We confirm receipt of your quotation request. Please quote the reference number below in any follow-up correspondence:</p>
              <p style="font-size:16px;font-weight:bold;padding:10px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;display:inline-block;">
                Enquiry Reference: ${escapeHtml(referenceNumber)}
              </p>
              <ul>
                <li><strong>Company:</strong> ${escapeHtml(body.companyName.trim())}</li>
                <li><strong>Product Family:</strong> ${escapeHtml(productName)}</li>
                <li><strong>Grade:</strong> ${escapeHtml(grade)}</li>
                <li><strong>Quantity:</strong> ${escapeHtml(volume)}</li>
                <li><strong>Packaging:</strong> ${escapeHtml(packaging)}</li>
                <li><strong>Destination:</strong> ${escapeHtml(formattedPort)}, ${escapeHtml(country)}</li>
              </ul>
              <p>Our Dubai commercial trading desk will review allocation, TDS/COA availability, and freight options and respond within 4 business hours.</p>
              <p>Best regards,<br/><strong>National Polymers FZ LLC — Commercial Trading Desk</strong></p>
            `,
          }),
        }).catch(() => {});
      } catch {
        // Non-blocking customer acknowledgement email
      }
    }

    try {
      const webhookUrl = process.env.ENQUIRY_NOTIFICATION_WEBHOOK;
      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "new_rfq_enquiry",
            referenceNumber,
            fullName: body.fullName.trim(),
            companyName: body.companyName.trim(),
            email: body.email.trim(),
            phone: body.phone.trim(),
            product: productName,
            grade: grade,
            volume: volume,
            packaging: packaging,
            incoterm: incoterm,
            destinationPort: destinationPort,
            country: country,
            notes: notes,
            timestamp: new Date().toISOString(),
          }),
        }).catch(() => {});
      }
    } catch {
      // Non-blocking notification
    }

    return NextResponse.json(
      {
        message: "Enquiry submitted successfully.",
        referenceNumber,
        enquiryId: insertedRow?.id || null,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit enquiry.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

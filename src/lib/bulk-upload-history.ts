import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase";

const BULK_HISTORY_PATH = "catalog/bulk-upload-history.json";
const MAX_HISTORY_BATCHES = 15;

export interface BulkUploadBatch<T = Record<string, unknown>> {
  id: string;
  target: "grades" | "products";
  mode: "merge" | "replace";
  fileName: string;
  createdAt: string;
  addedIds: string[];
  previousItems: T[];
  addedCount: number;
  updatedCount: number;
  totalImported: number;
}

export async function getBulkUploadHistory(): Promise<BulkUploadBatch[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from("uploads")
      .download(BULK_HISTORY_PATH);

    if (error || !data) {
      return [];
    }

    const parsed = JSON.parse(await data.text());
    return Array.isArray(parsed) ? (parsed as BulkUploadBatch[]) : [];
  } catch {
    return [];
  }
}

export async function saveBulkUploadHistory(batches: BulkUploadBatch[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const trimmed = batches.slice(0, MAX_HISTORY_BATCHES);
  const { error } = await supabase.storage
    .from("uploads")
    .upload(BULK_HISTORY_PATH, Buffer.from(JSON.stringify(trimmed, null, 2)), {
      contentType: "application/json",
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to save bulk upload history: ${error.message}`);
  }
}

export async function recordBulkUploadBatch(
  input: Omit<BulkUploadBatch, "id" | "createdAt">
): Promise<BulkUploadBatch> {
  const existing = await getBulkUploadHistory();
  const batch: BulkUploadBatch = {
    ...input,
    id: `batch-${Date.now()}-${randomUUID().slice(0, 6)}`,
    createdAt: new Date().toISOString(),
  };
  await saveBulkUploadHistory([batch, ...existing]);
  return batch;
}

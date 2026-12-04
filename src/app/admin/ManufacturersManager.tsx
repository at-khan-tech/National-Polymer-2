"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, ExternalLink, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { BrandInfo, PolymerGrade } from "@/data/gradesCatalog";
import { ImageUploadField } from "@/components/ImageUploadField";

type Notice = { type: "success" | "error"; message: string } | null;

const emptyForm = {
  name: "",
  fullName: "",
  origin: "",
  hqOrigin: "",
  productionOrigin: "",
  categories: "",
  status: "Refinery verified",
  description: "",
  logoUrl: "",
};

export function ManufacturersManager({
  grades = [],
  onUpdated,
}: {
  grades?: PolymerGrade[];
  onUpdated?: () => void;
}) {
  const [manufacturers, setManufacturers] = useState<BrandInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<BrandInfo | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState<Notice>(null);
  const [saving, setSaving] = useState(false);

  const loadManufacturers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/manufacturers", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.manufacturers)) {
        setManufacturers(data.manufacturers);
      }
    } catch {
      setNotice({ type: "error", message: "Failed to load manufacturers." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadManufacturers();
  }, []);

  const gradeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of grades) {
      const k = g.brand.toLowerCase();
      map.set(k, (map.get(k) || 0) + 1);
    }
    return map;
  }, [grades]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return manufacturers;
    return manufacturers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.fullName.toLowerCase().includes(q) ||
        m.origin.toLowerCase().includes(q) ||
        (m.productionOrigin || "").toLowerCase().includes(q) ||
        (m.hqOrigin || "").toLowerCase().includes(q) ||
        m.categories.some((c) => c.toLowerCase().includes(q))
    );
  }, [manufacturers, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setNotice(null);
    setDrawerOpen(true);
  };

  const openEdit = (item: BrandInfo) => {
    setEditing(item);
    setForm({
      name: item.name,
      fullName: item.fullName,
      origin: item.origin,
      hqOrigin: item.hqOrigin || "",
      productionOrigin: item.productionOrigin || "",
      categories: item.categories.join(", "),
      status: item.status,
      description: item.description,
      logoUrl: item.logoUrl,
    });
    setNotice(null);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNotice({ type: "error", message: "Manufacturer short name is required." });
      return;
    }

    setSaving(true);
    setNotice(null);

    const payload = {
      name: form.name.trim(),
      fullName: form.fullName.trim() || form.name.trim(),
      origin: form.origin.trim() || form.productionOrigin.trim() || "International",
      hqOrigin: form.hqOrigin.trim() || undefined,
      productionOrigin: form.productionOrigin.trim() || undefined,
      categories: form.categories
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      status: form.status.trim() || "Refinery verified",
      description: form.description.trim(),
      logoUrl: form.logoUrl.trim() || "/images/logobg.png",
    };

    try {
      const url = editing ? `/api/admin/manufacturers/${editing.id}` : "/api/admin/manufacturers";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save manufacturer.");
      setNotice({ type: "success", message: data.message || "Manufacturer saved." });
      await loadManufacturers();
      onUpdated?.();
      setTimeout(() => setDrawerOpen(false), 600);
    } catch (err) {
      setNotice({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to save manufacturer.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: BrandInfo) => {
    if (!window.confirm(`Remove manufacturer "${item.name}" from the directory?`)) return;
    try {
      const res = await fetch(`/api/admin/manufacturers/${item.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to remove manufacturer.");
      setManufacturers((prev) => prev.filter((m) => m.id !== item.id));
      onUpdated?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Unable to remove manufacturer.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Producer Directory &amp; Logos
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Manufacturers &amp; Sourcing Network
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage refiner brands, official original-colour logos, corporate headquarters vs production origins, and polymer portfolios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/manufacturers"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>Public Preview</span>
            <ExternalLink size={14} />
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Manufacturer</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand, country, or polymer..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-indigo-400"
          />
        </div>
        <span className="text-xs font-medium text-slate-500">
          Showing {filtered.length} of {manufacturers.length} manufacturers
        </span>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading manufacturers…
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const count = gradeCounts.get(item.name.toLowerCase()) || 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {count} Grades
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="relative h-16 w-full rounded-lg border border-slate-100 bg-white p-2 flex items-center justify-center mb-3">
                    <Image
                      src={item.logoUrl || "/images/logobg.png"}
                      alt={item.name}
                      fill
                      sizes="200px"
                      className="object-contain p-1.5"
                    />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{item.fullName}</p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Production:</span>
                    <span className="font-semibold text-slate-700 text-right">
                      {item.productionOrigin || item.origin}
                    </span>
                  </div>
                  {item.hqOrigin && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">HQ Country:</span>
                      <span className="font-semibold text-slate-700 text-right">{item.hqOrigin}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Portfolio:</span>
                    <span className="font-semibold text-indigo-600 text-right truncate">
                      {item.categories.join(" · ") || "—"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-2xs">
          <button
            type="button"
            aria-label="Close drawer"
            onClick={() => setDrawerOpen(false)}
            className="flex-1"
          />
          <div className="relative h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Building2 size={18} />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    {editing ? "Edit Manufacturer" : "New Manufacturer"}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900">
                    {editing ? editing.name : "Add Global Refiner"}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Short Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))}
                    placeholder="e.g. SABIC"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Portfolio (comma-separated)</label>
                  <input
                    value={form.categories}
                    onChange={(e) => setForm((c) => ({ ...c, categories: e.target.value }))}
                    placeholder="PP, HDPE, LDPE, PET"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Full Legal Name</label>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm((c) => ({ ...c, fullName: e.target.value }))}
                  placeholder="e.g. Saudi Basic Industries Corporation"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Primary Origin</label>
                  <input
                    value={form.origin}
                    onChange={(e) => setForm((c) => ({ ...c, origin: e.target.value }))}
                    placeholder="Saudi Arabia"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">HQ Country (Optional)</label>
                  <input
                    value={form.hqOrigin}
                    onChange={(e) => setForm((c) => ({ ...c, hqOrigin: e.target.value }))}
                    placeholder="South Korea"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Production Country</label>
                  <input
                    value={form.productionOrigin}
                    onChange={(e) => setForm((c) => ({ ...c, productionOrigin: e.target.value }))}
                    placeholder="Malaysia / South Korea"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Official Manufacturer Logo (Original Colours)"
                value={form.logoUrl}
                onChange={(url) => setForm((c) => ({ ...c, logoUrl: url }))}
                folder="general"
                aspectRatio="16:9"
                recommendedDimensions="400 × 180 px PNG/SVG"
                maxSizeMB={3}
                helperText="Upload original-colour manufacturer logo (transparent PNG or SVG)."
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
                  rows={3}
                  placeholder="Producer specialization and manufacturing entity notes."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              {notice && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    notice.type === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {notice.message}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Save Manufacturer" : "Add Manufacturer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

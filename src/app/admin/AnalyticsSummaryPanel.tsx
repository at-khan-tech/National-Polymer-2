"use client";

import React, { useMemo } from "react";
import { BarChart3, CheckCircle2, Download, ExternalLink } from "lucide-react";
import type { PolymerGrade } from "@/data/gradesCatalog";
import type { AdminEnquiry, AdminOrder } from "@/lib/content-store";
import { GA_MEASUREMENT_ID, GTM_ID } from "@/lib/analytics";

interface AnalyticsSummaryPanelProps {
  grades: PolymerGrade[];
  enquiries: AdminEnquiry[];
  orders: AdminOrder[];
}

export function AnalyticsSummaryPanel({
  grades,
  enquiries,
  orders,
}: AnalyticsSummaryPanelProps) {
  const gscConfigured = Boolean(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);

  const catalogStats = useMemo(() => {
    const published = grades.filter((g) => g.published !== false);
    const archived = grades.length - published.length;
    const verified = published.filter((g) => g.status === "Verified").length;
    const partial = published.filter((g) => g.status === "Partially Verified").length;
    const pending = published.filter((g) => g.status === "Pending").length;
    const pdfs = published.filter(
      (g) => g.tdsStatus === "available" && g.tdsUrl && (g.tdsUrl.startsWith("http") || g.tdsUrl.endsWith(".pdf"))
    ).length;
    return { total: grades.length, publishedCount: published.length, archived, verified, partial, pending, pdfs };
  }, [grades]);

  const monthlyPerformance = useMemo(() => {
    const months = new Map<
      string,
      { key: string; label: string; rfqs: number; quotedOrClosed: number; orders: number; orderValue: number }
    >();

    const touchMonth = (iso: string) => {
      const d = new Date(iso);
      const valid = !Number.isNaN(d.getTime());
      const key = valid
        ? `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
        : "Unknown";
      const label = valid
        ? d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
        : "Undated";
      if (!months.has(key)) {
        months.set(key, { key, label, rfqs: 0, quotedOrClosed: 0, orders: 0, orderValue: 0 });
      }
      return months.get(key)!;
    };

    for (const enq of enquiries) {
      const m = touchMonth(enq.createdAt);
      m.rfqs += 1;
      if (enq.status === "quoted" || enq.status === "closed") m.quotedOrClosed += 1;
    }

    for (const ord of orders) {
      const m = touchMonth(ord.createdAt);
      m.orders += 1;
      if (ord.status !== "cancelled") m.orderValue += Number(ord.total || 0);
    }

    return Array.from(months.values()).sort((a, b) => b.key.localeCompare(a.key)).slice(0, 6);
  }, [enquiries, orders]);

  const topRequestedFamilies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const enq of enquiries) {
      const k = enq.productName || enq.productSlug || "Other";
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [enquiries]);

  const exportMonthlyCsv = () => {
    const lines = [
      ["Month", "Total RFQs", "Quoted / Closed RFQs", "Orders", "Order Value"].join(","),
      ...monthlyPerformance.map((m) =>
        [m.label, m.rfqs, m.quotedOrClosed, m.orders, m.orderValue.toFixed(2)].join(",")
      ),
      "",
      ["Catalog Metric", "Count"].join(","),
      ["Total Grades (incl. Archived)", catalogStats.total].join(","),
      ["Published Grades", catalogStats.publishedCount].join(","),
      ["Verified Grades", catalogStats.verified].join(","),
      ["Partially Verified Grades", catalogStats.partial].join(","),
      ["Archived / Internal Only", catalogStats.archived].join(","),
      ["Direct Official TDS PDFs", catalogStats.pdfs].join(","),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `National_Polymers_Monthly_Performance_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            <BarChart3 size={18} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Analytics Integrations &amp; Monthly Performance Reporting
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Live tracking configuration (GA4, GTM, Search Console) and monthly RFQ/order commercial report.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportMonthlyCsv}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Download size={14} className="text-indigo-600" />
          <span>Export Monthly Report (.csv)</span>
        </button>
      </div>

      {/* GA4 / GTM / Search Console Status + Catalog Coverage */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Google Analytics 4</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                GA_MEASUREMENT_ID ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
              }`}
            >
              {GA_MEASUREMENT_ID ? "Connected" : "Env Pending"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {GA_MEASUREMENT_ID ? `ID: ${GA_MEASUREMENT_ID}` : "Set NEXT_PUBLIC_GA_MEASUREMENT_ID"}
          </p>
          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
          >
            <span>Open GA4 Console</span>
            <ExternalLink size={11} />
          </a>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Google Tag Manager</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                GTM_ID ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
              }`}
            >
              {GTM_ID ? "Connected" : "Env Pending"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {GTM_ID ? `Container: ${GTM_ID}` : "Set NEXT_PUBLIC_GTM_ID"}
          </p>
          <a
            href="https://tagmanager.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
          >
            <span>Open Tag Manager</span>
            <ExternalLink size={11} />
          </a>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Search Console</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                gscConfigured ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
              }`}
            >
              {gscConfigured ? "Verified" : "Env Pending"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {gscConfigured ? "Meta verification active" : "Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION"}
          </p>
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
          >
            <span>Open Search Console</span>
            <ExternalLink size={11} />
          </a>
        </div>

        <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Catalog Technical Audit</span>
            <CheckCircle2 size={14} className="text-emerald-600" />
          </div>
          <p className="mt-1 text-xs font-bold text-slate-900">
            {catalogStats.publishedCount} Live ({catalogStats.verified} Verified · {catalogStats.partial} Field-Level)
          </p>
          <p className="mt-1 text-[11px] text-emerald-800">
            {catalogStats.pdfs} PDFs live · {catalogStats.archived} Archived internally
          </p>
        </div>
      </div>

      {/* Monthly Breakdown + Top Polymer Families */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Month</th>
                <th className="px-4 py-2.5">RFQs</th>
                <th className="px-4 py-2.5">Quoted / Closed</th>
                <th className="px-4 py-2.5">Orders</th>
                <th className="px-4 py-2.5 text-right">Order Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthlyPerformance.length > 0 ? (
                monthlyPerformance.map((m) => (
                  <tr key={m.key}>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{m.label}</td>
                    <td className="px-4 py-2.5 text-slate-600">{m.rfqs}</td>
                    <td className="px-4 py-2.5 text-slate-600">{m.quotedOrClosed}</td>
                    <td className="px-4 py-2.5 text-slate-600">{m.orders}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-800">
                      {m.orderValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                    Monthly activity will populate automatically as RFQs and orders are recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-slate-100 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Top Enquired Polymer Families
          </h3>
          {topRequestedFamilies.length > 0 ? (
            <div className="space-y-2.5">
              {topRequestedFamilies.map(([name, count]) => (
                <div key={name} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 truncate pr-2">{name}</span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-bold text-indigo-700">
                    {count} RFQs
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No customer RFQ breakdown recorded yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}

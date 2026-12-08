"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CANDIDATE_GRADES,
  ALL_MANUFACTURER_BRANDS,
  type PolymerGrade,
} from "@/data/gradesCatalog";
import { TdsDownloadButton } from "@/components/TdsDownloadButton";
import { MobileCustomerJourney } from "@/components/MobileCustomerJourney";
import { ExternalLink, FileText } from "lucide-react";
import {
  trackTdsDownload,
  trackTdsRequest,
  trackQuoteRequest,
  trackBrandFilter,
  trackGradeView,
} from "@/lib/analytics";

interface GradeCatalogExplorerProps {
  initialBrand?: string;
  initialCategory?: string;
  initialGrades?: PolymerGrade[];
  compact?: boolean;
}

const PRODUCT_SLUG_MAP: Record<string, string> = {
  HDPE: "pe",
  LDPE: "pe",
  LLDPE: "pe",
  PP: "pp",
  PET: "pet",
  PVC: "pvc",
  PS: "ps",
  EVA: "eva",
  MASTERBATCH: "masterbatch-additives",
  ENGINEERING: "engineering-plastics",
  RECYCLED: "recycled",
};

function getProductSlug(category: string): string {
  return PRODUCT_SLUG_MAP[category.trim().toUpperCase()] || category.trim().toLowerCase();
}

export const GradeCatalogExplorer: React.FC<GradeCatalogExplorerProps> = ({
  initialBrand,
  initialCategory,
  initialGrades,
  compact = false,
}) => {
  const searchParams = useSearchParams();
  const urlBrand = searchParams?.get("brand") || initialBrand || "";
  const urlCategory = searchParams?.get("category") || initialCategory || "";
  const urlSearch = searchParams?.get("search") || searchParams?.get("q") || "";

  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [selectedBrand, setSelectedBrand] = useState(urlBrand);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [selectedApp, setSelectedApp] = useState("all");
  const [selectedMfiRange, setSelectedMfiRange] = useState("all");
  const [selectedDensityRange, setSelectedDensityRange] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "Verified" | "Partially Verified" | "Pending">("all");
  const [activeTdsGrade, setActiveTdsGrade] = useState<PolymerGrade | null>(null);
  const [gradesList, setGradesList] = useState<PolymerGrade[]>(() =>
    (initialGrades && initialGrades.length > 0 ? initialGrades : CANDIDATE_GRADES).filter(
      (g) => g.published !== false
    )
  );
  const [brandsCatalog, setBrandsCatalog] = useState(ALL_MANUFACTURER_BRANDS);

  // Sync state if URL search parameters change
  useEffect(() => {
    if (urlBrand) setSelectedBrand(urlBrand);
    if (urlCategory) setSelectedCategory(urlCategory);
    if (urlSearch) setSearchQuery(urlSearch);
  }, [urlBrand, urlCategory, urlSearch]);

  // Keep grades & manufacturers dynamic from database / API
  useEffect(() => {
    fetch("/api/grades", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.grades) && data.grades.length > 0) {
          setGradesList(data.grades.filter((g: PolymerGrade) => g.published !== false));
        }
      })
      .catch(() => {});

    fetch("/api/manufacturers", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.manufacturers) && data.manufacturers.length > 0) {
          setBrandsCatalog(data.manufacturers);
        }
      })
      .catch(() => {});
  }, []);

  // Dynamically extract all brands from live grades (seeded with managed manufacturers)
  const dynamicBrands = useMemo(() => {
    const brandMap = new Map<string, { id: string; name: string; origin: string }>();
    brandsCatalog.forEach((mb) => {
      brandMap.set(mb.name.toLowerCase(), {
        id: mb.id,
        name: mb.name,
        origin: mb.productionOrigin || mb.origin,
      });
    });
    gradesList.forEach((g) => {
      if (g.brand && !brandMap.has(g.brand.toLowerCase())) {
        brandMap.set(g.brand.toLowerCase(), {
          id: g.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name: g.brand,
          origin: g.origin || "Global",
        });
      }
    });
    return Array.from(brandMap.values());
  }, [gradesList]);

  // Dynamically extract all categories from live grades
  const dynamicCategories = useMemo(() => {
    const defaultCats = [
      "PP",
      "HDPE",
      "MDPE",
      "LDPE",
      "LLDPE",
      "PET",
      "PVC",
      "PS",
      "EVA",
      "Masterbatch",
      "Engineering",
      "Recycled",
    ];
    const set = new Set(defaultCats);
    gradesList.forEach((g) => {
      if (g.category) set.add(g.category.trim());
    });
    return ["all", ...Array.from(set)];
  }, [gradesList]);

  // Extract unique applications dynamically
  const allApplications = useMemo(() => {
    const set = new Set<string>();
    gradesList.forEach((g) => {
      if (g.application) {
        const parts = g.application.split(/[\/,]/).map((p) => p.trim());
        parts.forEach((p) => {
          if (p) set.add(p);
        });
      }
    });
    return Array.from(set).sort();
  }, [gradesList]);

  // Helper to parse confirmed numeric values only (excludes unconfirmed / Specification on Request)
  const parseNumeric = (str: string | undefined): number | null => {
    if (!str) return null;
    const lower = str.toLowerCase();
    if (
      lower.includes("request") ||
      lower.includes("pending") ||
      lower.includes("unconfirmed") ||
      lower.includes("not stated") ||
      lower.includes("convention") ||
      lower.includes("indicative") ||
      lower.includes("approx") ||
      lower.includes("vary")
    ) {
      return null;
    }
    const match = str.match(/([0-9]+(?:\.[0-9]+)?)/);
    if (!match) return null;
    const val = parseFloat(match[1]);
    return isNaN(val) ? null : val;
  };

  // Filtered grades list from dynamic grades
  const filteredGrades = useMemo(() => {
    return gradesList.filter((g) => {
      if (g.published === false) return false;
      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const match =
          g.grade.toLowerCase().includes(query) ||
          g.brand.toLowerCase().includes(query) ||
          g.category.toLowerCase().includes(query) ||
          g.subCategory.toLowerCase().includes(query) ||
          g.application.toLowerCase().includes(query) ||
          g.origin.toLowerCase().includes(query);
        if (!match) return false;
      }

      // Brand filter (smart multi-alias & keyword matching)
      if (selectedBrand && selectedBrand !== "all") {
        const target = selectedBrand.toLowerCase().trim();
        const gBrand = g.brand.toLowerCase().trim();
        const targetKeywords = target.split(/[\/\-,]/).map((k) => k.trim()).filter(Boolean);
        const gKeywords = gBrand.split(/[\/\-,]/).map((k) => k.trim()).filter(Boolean);

        const directMatch = gBrand.includes(target) || target.includes(gBrand);
        const keywordMatch =
          targetKeywords.some((tk) => gBrand.includes(tk)) ||
          gKeywords.some((gk) => target.includes(gk));

        if (!directMatch && !keywordMatch) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory && selectedCategory !== "all") {
        if (g.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // Application filter
      if (selectedApp && selectedApp !== "all") {
        if (!g.application.toLowerCase().includes(selectedApp.toLowerCase())) {
          return false;
        }
      }

      // Verification Status filter
      if (selectedStatus !== "all" && g.status !== selectedStatus) {
        return false;
      }

      // Flow Property Range filter (adapts to PET IV, PVC K-Value, EVA VA%/MFR, Masterbatch Carrier, or MFR)
      if (selectedMfiRange && selectedMfiRange !== "all") {
        const catUpper = selectedCategory.toUpperCase();
        if (catUpper === "MASTERBATCH") {
          const carrierText = `${g.carrierResin || ""} ${g.subCategory} ${g.application} ${g.notes || ""}`.toLowerCase();
          if (selectedMfiRange === "carrier-pe" && !/\b(pe|ldpe|lldpe|hdpe)\b/.test(carrierText)) return false;
          if (selectedMfiRange === "carrier-pp" && !/\bpp\b/.test(carrierText)) return false;
          if (selectedMfiRange === "carrier-universal" && !carrierText.includes("universal")) return false;
        } else if (catUpper === "EVA" && selectedMfiRange.startsWith("va-")) {
          const vaNum = parseNumeric(g.vaContent);
          if (vaNum === null) return false;
          if (selectedMfiRange === "va-lte-18" && !(vaNum <= 18)) return false;
          if (selectedMfiRange === "va-gt-18" && !(vaNum > 18)) return false;
        } else if (catUpper === "PP" && selectedMfiRange === "impact-specs") {
          const isImpact =
            g.subCategory.toLowerCase().includes("impact") ||
            Boolean(g.impactStrength) ||
            Boolean(g.flexuralModulus);
          if (!isImpact) return false;
        } else {
          const flowVal = parseNumeric(g.mfi);
          if (flowVal === null) return false;
          if (catUpper === "PET") {
            if (selectedMfiRange === "iv-under-080" && !(flowVal < 0.8)) return false;
            if (selectedMfiRange === "iv-080-084" && !(flowVal >= 0.8 && flowVal <= 0.84)) return false;
            if (selectedMfiRange === "iv-over-084" && !(flowVal > 0.84)) return false;
          } else if (catUpper === "PVC") {
            if (selectedMfiRange === "k-under-60" && !(flowVal < 60)) return false;
            if (selectedMfiRange === "k-60-68" && !(flowVal >= 60 && flowVal <= 68)) return false;
            if (selectedMfiRange === "k-over-68" && !(flowVal > 68)) return false;
          } else {
            if (selectedMfiRange === "under-1" && !(flowVal < 1.0)) return false;
            if (selectedMfiRange === "1-5" && !(flowVal >= 1.0 && flowVal <= 5.0)) return false;
            if (selectedMfiRange === "5-20" && !(flowVal > 5.0 && flowVal <= 20.0)) return false;
            if (selectedMfiRange === "over-20" && !(flowVal > 20.0)) return false;
          }
        }
      }

      // Density Range filter
      if (selectedDensityRange && selectedDensityRange !== "all") {
        const density = parseNumeric(g.density);
        if (density === null) return false;
        if (selectedDensityRange === "under-0.925" && !(density < 0.925)) return false;
        if (selectedDensityRange === "0.925-0.940" && !(density >= 0.925 && density <= 0.940)) return false;
        if (selectedDensityRange === "over-0.940" && !(density > 0.940)) return false;
      }

      return true;
    });
  }, [searchQuery, selectedBrand, selectedCategory, selectedApp, selectedMfiRange, selectedDensityRange, selectedStatus, gradesList]);

  return (
    <div className="w-full">
      {/* ─── Top Filter & Search Controls (Desktop Only) ─── */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-7 mb-6 sm:mb-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Search bar */}
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by grade (e.g. H312, 500P, 118NJA), manufacturer (SABIC, APC)..."
              className="w-full pl-10 sm:pl-11 pr-14 py-2.5 sm:py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Filter Pills Row: Brands */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Filter by Manufacturer / Brand:
              </span>
              {selectedBrand && selectedBrand !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedBrand("all")}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  Reset brand
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSelectedBrand("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${!selectedBrand || selectedBrand === "all"
                  ? "bg-navy text-white shadow-xs"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
              >
                All Brands
              </button>
              {dynamicBrands.map((b) => {
                const isActive =
                  selectedBrand.toLowerCase() === b.name.toLowerCase() ||
                  selectedBrand.toLowerCase() === b.id.toLowerCase();
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBrand(b.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${isActive
                      ? "bg-primary text-white shadow-xs"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                      }`}
                  >
                    <span>{b.name}</span>
                    <span className="text-[10px] opacity-75 font-normal">({b.origin.split("/")[0].trim()})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Pills Row: Polymer Category, Application, Flow Property & Density Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
            {/* Category */}
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-500 block mb-2">
                Polymer Category:
              </span>
              <select
                value={selectedCategory || "all"}
                onChange={(e) => {
                  setSelectedCategory(e.target.value === "all" ? "" : e.target.value);
                  setSelectedMfiRange("all");
                  setSelectedDensityRange("all");
                }}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition font-medium"
              >
                <option value="all">All Categories (PP, PE, PET, PVC, PS...)</option>
                {dynamicCategories.filter((c) => c !== "all").map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Application */}
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-500 block mb-2">
                Processing Application:
              </span>
              <select
                value={selectedApp}
                onChange={(e) => setSelectedApp(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              >
                <option value="all">All Applications (Blow, Injection, Film...)</option>
                {allApplications.map((app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                ))}
              </select>
            </div>

            {/* Polymer-Specific Flow Property Filter (IV for PET, K-Value for PVC, MFR for Polyolefins/EVA/PS) */}
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-500 block mb-2">
                {selectedCategory.toUpperCase() === "PET"
                  ? "Intrinsic Viscosity (IV):"
                  : selectedCategory.toUpperCase() === "PVC"
                  ? "K-Value Range:"
                  : selectedCategory.toUpperCase() === "EVA"
                  ? "MFR / VA% Range (g/10 min):"
                  : selectedCategory.toUpperCase() === "MASTERBATCH"
                  ? "Dosage / Carrier Spec:"
                  : "MFR / Flow Rate (g/10 min):"}
              </span>
              <select
                value={selectedMfiRange}
                onChange={(e) => setSelectedMfiRange(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition font-medium"
              >
                {selectedCategory.toUpperCase() === "PET" ? (
                  <>
                    <option value="all">All IV Values (dL/g)</option>
                    <option value="iv-under-080">&lt; 0.80 dL/g (Hot-Fill / Sheet)</option>
                    <option value="iv-080-084">0.80 – 0.84 dL/g (Water / Oil Bottles)</option>
                    <option value="iv-over-084">&gt; 0.84 dL/g (CSD / Heavy-Wall)</option>
                  </>
                ) : selectedCategory.toUpperCase() === "PVC" ? (
                  <>
                    <option value="all">All K-Values</option>
                    <option value="k-under-60">K57 – K59 (Injection / Calendered)</option>
                    <option value="k-60-68">K65 – K68 (Pipes / Profiles)</option>
                    <option value="k-over-68">K70+ (Cable / Flexible)</option>
                  </>
                ) : selectedCategory.toUpperCase() === "EVA" ? (
                  <>
                    <option value="all">All VA% &amp; Flow Rates</option>
                    <option value="va-lte-18">&le; 18% VA Content (Film / Adhesives / Solar)</option>
                    <option value="va-gt-18">&gt; 18% VA Content (28% High-VA / Foaming)</option>
                    <option value="1-5">MFR 1.0 – 5.0 g/10 min</option>
                    <option value="5-20">MFR 5.0 – 20.0 g/10 min</option>
                  </>
                ) : selectedCategory.toUpperCase() === "MASTERBATCH" ? (
                  <>
                    <option value="all">All Carrier Resins &amp; Dosages</option>
                    <option value="carrier-pe">PE Carrier (LDPE / LLDPE / HDPE)</option>
                    <option value="carrier-pp">PP Carrier (Homopolymer / Copolymer)</option>
                    <option value="carrier-universal">Universal Carrier (Multi-Resin)</option>
                  </>
                ) : (
                  <>
                    <option value="all">All Flow Rates</option>
                    <option value="under-1">&lt; 1.0 (Blow / Extrusion / Pipe)</option>
                    <option value="1-5">1.0 – 5.0 (Film / Raffia / Tape)</option>
                    <option value="5-20">5.0 – 20.0 (Standard Injection)</option>
                    <option value="over-20">&gt; 20.0 (High Flow / Thin-wall)</option>
                    {selectedCategory.toUpperCase() === "PP" && (
                      <option value="impact-specs">Impact Copolymer / Impact &amp; Modulus Verified</option>
                    )}
                  </>
                )}
              </select>
            </div>

            {/* Density Range */}
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-500 block mb-2">
                {selectedCategory.toUpperCase() === "PVC"
                  ? "Bulk / Resin Density (g/cm³):"
                  : "Density Range (g/cm³):"}
              </span>
              <select
                value={selectedDensityRange}
                onChange={(e) => setSelectedDensityRange(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition font-medium"
              >
                <option value="all">All Density Ranges</option>
                <option value="under-0.925">&lt; 0.925 (LDPE / LLDPE / PP)</option>
                <option value="0.925-0.940">0.925 – 0.940 (MDPE / EVA)</option>
                <option value="over-0.940">&gt; 0.940 (HDPE / PET / PS)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Result Status Count & Verification Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-gray-600">
            Showing <span className="text-primary font-bold">{filteredGrades.length}</span> published grades
            {" "}({filteredGrades.filter((g) => g.status === "Verified").length} verified,{" "}
            {filteredGrades.filter((g) => g.status === "Partially Verified").length} partially verified)
          </span>
          <div className="inline-flex flex-wrap rounded-lg border border-gray-200 bg-white p-0.5 text-[11px] font-semibold">
            {(["all", "Verified", "Partially Verified", "Pending"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  selectedStatus === st
                    ? "bg-navy text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {st === "all"
                  ? "All"
                  : st === "Verified"
                  ? "Verified"
                  : st === "Partially Verified"
                  ? "Partially Verified"
                  : "On Enquiry"}
              </button>
            ))}
          </div>
        </div>
        {(searchQuery || (selectedBrand && selectedBrand !== "all") || (selectedCategory && selectedCategory !== "all") || (selectedApp && selectedApp !== "all") || (selectedMfiRange && selectedMfiRange !== "all") || (selectedDensityRange && selectedDensityRange !== "all") || selectedStatus !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedBrand("all");
              setSelectedCategory("all");
              setSelectedApp("all");
              setSelectedMfiRange("all");
              setSelectedDensityRange("all");
              setSelectedStatus("all");
            }}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* ─── MOBILE GUIDED CUSTOMER JOURNEY (Category -> Brand -> Grade -> RFQ) ─── */}
      <div className="md:hidden">
        <MobileCustomerJourney
          initialCategory={selectedCategory}
          initialBrand={selectedBrand}
          gradesList={gradesList}
          onTdsClick={(g) => setActiveTdsGrade(g)}
        />
      </div>

      {/* ─── DESKTOP CATALOG VIEW (>= md) ─── */}
      <div className="hidden md:block">
        {filteredGrades.length === 0 ? (
          selectedCategory.toUpperCase() === "MASTERBATCH" ? (
            <div className="bg-white rounded-2xl border border-orange-200 p-8 sm:p-10 text-center">
              <span className="inline-block px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[10px] font-bold uppercase tracking-wider text-primary mb-3">
                Custom Compounded Masterbatch &amp; Additives
              </span>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Carrier-Matched White, Black, Color &amp; UV Masterbatch
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-gray-600 max-w-xl mx-auto">
                Masterbatch lots are supplied directly against your required carrier resin (PE / PP / Universal), active additive loading %, and let-down dosage ratio.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/products/masterbatch-additives"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-navy hover:border-primary hover:text-primary transition"
                >
                  View Masterbatch Specs
                </Link>
                <Link
                  href="/enquiry?product=masterbatch-additives&grade=Custom%20Masterbatch%20Spec"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-darker transition shadow-xs"
                >
                  Request Custom Masterbatch Quote
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 sm:p-12 text-center">
              <svg className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-base font-semibold text-gray-900">No matching polymer grades found</h3>
              <p className="mt-1 text-xs text-gray-500 max-w-sm mx-auto">
                Try adjusting your search terms or clearing brand/application filters. You can also request a custom grade quote.
              </p>
              <Link
                href="/enquiry"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-darker transition shadow-xs"
              >
                Request Custom Grade Quote
              </Link>
            </div>
          )
        ) : (
          /* DESKTOP TABLE VIEW */
          <div className="w-full overflow-x-auto xl:overflow-x-visible rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse table-auto xl:table-fixed">
              <colgroup className="hidden xl:table-column-group">
                <col className="w-[15%]" />
                <col className="w-[13%]" />
                <col className="w-[14%]" />
                <col className="w-[11%]" />
                <col className="w-[10%]" />
                <col className="w-[20%]" />
                <col className="w-[17%]" />
              </colgroup>
              <thead>
                <tr className="bg-gray-50/90 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                  <th className="py-3.5 px-3 sm:px-4 xl:px-5">Manufacturer &amp; Origin</th>
                  <th className="py-3.5 px-3 sm:px-4">Grade Code</th>
                  <th className="py-3.5 px-3 sm:px-4">Material Type / Subtype</th>
                  <th className="py-3.5 px-3 sm:px-4">
                    {selectedCategory.toUpperCase() === "PET"
                      ? "Intrinsic Viscosity (IV)"
                      : selectedCategory.toUpperCase() === "PVC"
                      ? "K-Value"
                      : selectedCategory.toUpperCase() === "MASTERBATCH"
                      ? "Carrier & Dosage"
                      : "Flow / IV / K-Value"}
                  </th>
                  <th className="py-3.5 px-3 sm:px-4">
                    {selectedCategory.toUpperCase() === "PVC" ? "Bulk / Resin Density" : "Typical Density"}
                  </th>
                  <th className="py-3.5 px-3 sm:px-4">Typical Applications</th>
                  <th className="py-3.5 px-3 sm:px-4 text-center">TDS &amp; Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                {filteredGrades.map((g) => {
                  const enquiryUrl = `/enquiry?product=${getProductSlug(g.category)}&grade=${encodeURIComponent(
                    g.grade
                  )}&brand=${encodeURIComponent(g.brand)}&origin=${encodeURIComponent(
                    g.origin
                  )}&sub=${encodeURIComponent(g.subCategory)}`;

                  return (
                    <tr
                      key={g.id}
                      className="hover:bg-primary-soft/30 transition-colors group"
                    >
                      {/* Manufacturer & Origin */}
                      <td className="py-3 px-3 sm:px-4 xl:px-5">
                        <Link href={`/grades/${g.id}`} className="flex flex-col group/brand">
                          <span className="font-bold text-gray-900 group-hover/brand:text-primary transition-colors leading-tight">
                            {g.brand}
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium">
                            {g.origin}
                          </span>
                        </Link>
                      </td>

                      {/* Grade Code */}
                      <td className="py-3 px-3 sm:px-4">
                        <Link
                          href={`/grades/${g.id}`}
                          className="font-mono font-bold text-navy hover:text-primary hover:bg-primary-soft px-2 py-0.5 rounded bg-slate-100 text-xs tracking-wide transition-colors inline-block"
                        >
                          {g.grade}
                        </Link>
                      </td>

                      {/* Category & Subtype */}
                      <td className="py-3 px-3 sm:px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-800 leading-tight">
                            {g.category}
                          </span>
                          <span className="text-[10.5px] text-gray-500 line-clamp-1">
                            {g.subCategory}
                          </span>
                        </div>
                      </td>

                      {/* Flow Property / IV / K-Value */}
                      <td className="py-3 px-3 sm:px-4">
                        <div className="flex flex-col gap-0.5">
                          {g.mfi === "Technical Verification Pending" || g.mfi === "Specification on Request" ? (
                            <span className="inline-block w-fit px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10.5px] font-medium text-amber-800">
                              {g.mfi === "Specification on Request" ? "Spec on Request" : "Verification Pending"}
                            </span>
                          ) : (
                            <span className="font-mono text-gray-700 text-xs">
                              {g.mfi}
                            </span>
                          )}
                          {g.vaContent && (
                            <span className="text-[10px] font-semibold text-amber-700">
                              VA: {g.vaContent}
                            </span>
                          )}
                          {g.carrierResin && (
                            <span className="text-[10px] font-semibold text-indigo-700">
                              Carrier: {g.carrierResin}{g.recommendedDosage ? ` · ${g.recommendedDosage}` : ""}
                            </span>
                          )}
                          {(g.impactStrength || g.flexuralModulus || g.tensileModulus) && (
                            <span
                              className="text-[10px] text-slate-500 truncate max-w-[160px]"
                              title={[
                                g.tensileModulus ? `Tensile Modulus: ${g.tensileModulus}` : "",
                                g.flexuralModulus ? `Flexural Modulus: ${g.flexuralModulus}` : "",
                                g.impactStrength ? `Impact: ${g.impactStrength}` : "",
                              ].filter(Boolean).join(" | ")}
                            >
                              {g.impactStrength
                                ? `Impact: ${g.impactStrength}`
                                : g.tensileModulus
                                ? `Tensile Mod: ${g.tensileModulus}`
                                : `Flexural Mod: ${g.flexuralModulus}`}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Density */}
                      <td className="py-3 px-3 sm:px-4">
                        {g.density === "Technical Verification Pending" || g.density === "Specification on Request" ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10.5px] font-medium text-amber-800">
                            {g.density === "Specification on Request" ? "Spec on Request" : "Verification Pending"}
                          </span>
                        ) : (
                          <span className="font-mono text-gray-600 text-xs whitespace-nowrap">
                            {g.density}
                          </span>
                        )}
                      </td>

                      {/* Application */}
                      <td className="py-3 px-3 sm:px-4">
                        <span
                          className="inline-block px-2 py-0.5 rounded-md bg-gray-100 text-[11px] font-medium text-gray-700 max-w-full truncate"
                          title={g.application}
                        >
                          {g.application}
                        </span>
                      </td>

                      {/* Action & TDS */}
                      <td className="py-3 px-3 sm:px-4">
                        <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                          {/* Direct Grade Detail Link */}
                          <Link
                            href={`/grades/${g.id}`}
                            onClick={() => trackGradeView(g.grade, g.brand, g.category)}
                            title={`View dynamic specs for ${g.grade}`}
                            className="px-2 py-1 rounded border border-gray-200 hover:border-primary text-[11px] font-medium text-gray-700 hover:text-primary hover:bg-primary-soft transition flex items-center gap-1 shrink-0"
                          >
                            <span>Specs</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>

                          {/* 3-Tier TDS Button */}
                          {g.tdsStatus === "available" && g.tdsUrl && (g.tdsUrl.startsWith("http") || g.tdsUrl.endsWith(".pdf")) ? (
                            <a
                              href={g.tdsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => trackTdsDownload(g.grade, g.brand, g.category, g.tdsUrl)}
                              title="Download exact-grade producer Technical Data Sheet (PDF)"
                              className="px-2 py-1 rounded border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[11px] font-semibold text-emerald-800 transition flex items-center gap-1 shrink-0"
                            >
                              <FileText className="w-3 h-3 text-emerald-600" />
                              <span>Download TDS</span>
                            </a>
                          ) : g.tdsStatus === "pending" || g.status === "Pending" ? (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTdsGrade(g);
                                trackGradeView(g.grade, g.brand, g.category);
                              }}
                              title="Technical verification in progress from refiner documentation"
                              className="px-2 py-1 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-[10.5px] font-medium text-amber-800 transition flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              <span>Verification Pending</span>
                            </button>
                          ) : (
                            <Link
                              href={`${enquiryUrl}&action=request-tds`}
                              onClick={() => trackTdsRequest(g.grade, g.brand, g.category)}
                              title="Request manufacturer Technical Data Sheet from trade desk"
                              className="px-2 py-1 rounded border border-navy/30 hover:border-navy bg-slate-50 hover:bg-navy/5 text-[11px] font-medium text-navy transition flex items-center gap-1 shrink-0"
                            >
                              <FileText className="w-3 h-3 text-navy" />
                              <span>Request TDS</span>
                            </Link>
                          )}

                          {/* Request Quote Button */}
                          <Link
                            href={enquiryUrl}
                            onClick={() => trackQuoteRequest(g.category.toLowerCase(), g.grade, g.brand)}
                            className="px-2.5 py-1 rounded-lg bg-primary hover:bg-primary-darker text-white text-[11px] font-bold shadow-2xs hover:shadow-sm transition cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <span>Quote</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── TDS Specification Modal ─── */}
      {activeTdsGrade && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-news-fade"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl border border-gray-200 relative text-left">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 sm:pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Technical Data Sheet (TDS)
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-0.5">
                  {activeTdsGrade.brand} {activeTdsGrade.grade}
                </h3>
                <p className="text-xs text-gray-500">
                  {activeTdsGrade.subCategory} · Origin: {activeTdsGrade.origin}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTdsGrade(null)}
                aria-label="Close TDS Modal"
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Specs Grid */}
            <div className="my-4 sm:my-5 space-y-3">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Typical Flow Property
                  </span>
                  <span className="font-mono font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block">
                    {activeTdsGrade.mfi}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Typical Density
                  </span>
                  <span className="font-mono font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block">
                    {activeTdsGrade.density}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Export Packaging
                  </span>
                  <span className="font-semibold text-gray-900 text-xs sm:text-sm mt-0.5 block">
                    {activeTdsGrade.packaging || "Manufacturer-standard packaging, confirmed at quotation."}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Payment &amp; Trade Terms
                  </span>
                  <span className="font-semibold text-gray-900 text-xs sm:text-sm mt-0.5 block">
                    {activeTdsGrade.paymentTerms || "TT 30% / 70% docs; LC at sight / 30–90 days; FOB / CFR / CIF"}
                  </span>
                </div>
              </div>

              {(activeTdsGrade.vaContent ||
                activeTdsGrade.impactStrength ||
                activeTdsGrade.flexuralModulus ||
                activeTdsGrade.tensileModulus ||
                activeTdsGrade.tensileStrength ||
                activeTdsGrade.acetaldehyde ||
                activeTdsGrade.colour ||
                activeTdsGrade.carrierResin ||
                activeTdsGrade.additiveConcentration ||
                activeTdsGrade.recommendedDosage) && (
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {activeTdsGrade.vaContent && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">VA Content</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.vaContent}</span>
                    </div>
                  )}
                  {activeTdsGrade.impactStrength && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Impact Strength</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.impactStrength}</span>
                    </div>
                  )}
                  {activeTdsGrade.tensileModulus && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Tensile Modulus</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.tensileModulus}</span>
                    </div>
                  )}
                  {activeTdsGrade.flexuralModulus && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Flexural Modulus</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.flexuralModulus}</span>
                    </div>
                  )}
                  {activeTdsGrade.tensileStrength && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Tensile Strength</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.tensileStrength}</span>
                    </div>
                  )}
                  {activeTdsGrade.acetaldehyde && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Acetaldehyde (AA)</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.acetaldehyde}</span>
                    </div>
                  )}
                  {activeTdsGrade.colour && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Colour (L* / b*)</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.colour}</span>
                    </div>
                  )}
                  {activeTdsGrade.carrierResin && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Carrier Resin</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.carrierResin}</span>
                    </div>
                  )}
                  {activeTdsGrade.additiveConcentration && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Additive Loading</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.additiveConcentration}</span>
                    </div>
                  )}
                  {activeTdsGrade.recommendedDosage && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Recommended Dosage</span>
                      <span className="font-mono font-bold text-gray-900 text-xs mt-0.5 block">{activeTdsGrade.recommendedDosage}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                  Processing &amp; Application Guidance
                </span>
                <span className="font-semibold text-gray-800 text-xs mt-1 block">
                  {activeTdsGrade.application}
                </span>
                {activeTdsGrade.notes && (
                  <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                    {activeTdsGrade.notes}
                  </p>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-700">
                <strong>Supply &amp; Origin:</strong> Direct international shipment from manufacturer origin ({activeTdsGrade.origin}). Availability on request subject to customer application and agreed commercial terms.
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3.5 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTdsGrade(null)}
                  className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 rounded-lg"
                >
                  Close
                </button>
                <Link
                  href={`/grades/${activeTdsGrade.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-navy hover:text-primary transition"
                >
                  <span>Full Grade Page</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <TdsDownloadButton grade={activeTdsGrade} variant="outline" />
                <Link
                  href={`/enquiry?product=${getProductSlug(activeTdsGrade.category)}&grade=${encodeURIComponent(
                    activeTdsGrade.grade
                  )}&brand=${encodeURIComponent(activeTdsGrade.brand)}&origin=${encodeURIComponent(
                    activeTdsGrade.origin
                  )}&sub=${encodeURIComponent(activeTdsGrade.subCategory)}`}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-darker text-white text-xs font-bold shadow-sm transition text-center"
                >
                  Enquire Quote &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

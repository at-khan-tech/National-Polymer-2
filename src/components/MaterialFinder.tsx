"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";

interface MaterialOption {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

const step1Options: MaterialOption[] = [
  {
    id: "packaging",
    title: "Flexible packaging",
    desc: "Blown film, stretch wrap, pouches and liners (LDPE / LLDPE)",
    icon: "deployed-code",
  },
  {
    id: "bottles",
    title: "Bottles, preforms & containers",
    desc: "Water, CSD & oil bottles, jerrycans (PET / HDPE)",
    icon: "water-bottle",
  },
  {
    id: "pipes",
    title: "Pipes, profiles & sheets",
    desc: "Pressure pipes, conduits and rigid PVC / PE100",
    icon: "construction",
  },
  {
    id: "moulded",
    title: "Moulded & thermoformed",
    desc: "Housewares, food trays, disposables & caps (PP / GPPS / HIPS)",
    icon: "category",
  },
  {
    id: "masterbatch",
    title: "Masterbatch & additives",
    desc: "White, black, color, UV & processing concentrates",
    icon: "auto-awesome",
  },
  {
    id: "automotive",
    title: "Automotive, solar & technical",
    desc: "Impact PP, EVA copolymers & engineering resins",
    icon: "precision-manufacturing",
  },
];

const step2Options: Record<string, string[]> = {
  packaging: ["Blown Film Extrusion (LDPE / LLDPE)", "Cast Stretch & Lamination Film", "Raffia & Woven Sacks (PP)"],
  bottles: ["ISBM Bottle & Preform (PET IV 0.79–0.88)", "Extrusion Blow Moulding (HDPE)", "Caps & Closures (PP / HDPE)"],
  pipes: ["PE100 / PE80 Pressure Pipe Extrusion", "Rigid PVC Pipe & Profile (K67 / K57)", "Sheet & Conduit Extrusion"],
  moulded: ["PP Injection & Thin-Wall Moulding", "GPPS Clear Extrusion & Moulding", "HIPS Thermoforming & Trays"],
  masterbatch: ["TiO₂ White & Color Masterbatch", "Carbon Black Pipe & Film Masterbatch", "UV, Slip & Antioxidant Additives"],
  automotive: ["PP Impact Copolymer (Automotive / Crates)", "EVA Adhesives, Footwear & Solar Film", "Engineering Resins (ABS / PC / PA)"],
};

interface RecommendationDetail {
  title: string;
  catalogHref: string;
  enquiryProduct: string;
  specsHint: string;
}

const recommendationsByApp: Record<string, RecommendationDetail> = {
  packaging: {
    title: "Prime LDPE, LLDPE (C4 / C6 / mLLDPE) & PP Raffia Grades",
    catalogHref: "/products?category=LLDPE#grades-explorer",
    enquiryProduct: "pe",
    specsHint: "Specified by MFR (190°C/2.16 kg or 230°C/2.16 kg) and density (0.900 – 0.927 g/cm³).",
  },
  bottles: {
    title: "Bottle-Grade PET (IV 0.790 – 0.880 dL/g) & Blow Moulding HDPE",
    catalogHref: "/products?category=PET#grades-explorer",
    enquiryProduct: "pet",
    specsHint: "PET grades (Wankai, JADE) specified by Intrinsic Viscosity (IV); HDPE blow moulding by MFR & ESCR.",
  },
  pipes: {
    title: "Bimodal HDPE PE100 Pipe & Suspension PVC (K57 – K70)",
    catalogHref: "/products?category=PVC#grades-explorer",
    enquiryProduct: "pvc",
    specsHint: "PE100 pipe specified by MFR (190°C/5.0 kg) & MRS 10; PVC specified by K-Value & apparent bulk density.",
  },
  moulded: {
    title: "Prime PP Homopolymer/Copolymer, GPPS & HIPS (Polystyrene)",
    catalogHref: "/products?category=PS#grades-explorer",
    enquiryProduct: "ps",
    specsHint: "GPPS (clarity) & HIPS (thermoforming/impact) alongside high-flow PP injection grades.",
  },
  masterbatch: {
    title: "Carrier-Matched Masterbatch & Functional Additive Concentrates",
    catalogHref: "/products/masterbatch-additives",
    enquiryProduct: "masterbatch-additives",
    specsHint: "Specified by carrier resin (PE / PP / Universal), active additive %, and recommended let-down dosage.",
  },
  automotive: {
    title: "PP Impact Copolymer, EVA Copolymers & Engineering Plastics",
    catalogHref: "/products?category=EVA#grades-explorer",
    enquiryProduct: "eva",
    specsHint: "PP Impact Copolymer (Izod impact & flexural modulus), EVA (VA% & MFR), plus ABS / PC / PA grades.",
  },
};

const QUICK_POLYMER_FAMILIES = [
  { label: "PP", href: "/products?category=PP#grades-explorer" },
  { label: "HDPE", href: "/products?category=HDPE#grades-explorer" },
  { label: "LDPE", href: "/products?category=LDPE#grades-explorer" },
  { label: "LLDPE", href: "/products?category=LLDPE#grades-explorer" },
  { label: "PET", href: "/products?category=PET#grades-explorer" },
  { label: "PVC", href: "/products?category=PVC#grades-explorer" },
  { label: "PS (GPPS/HIPS)", href: "/products?category=PS#grades-explorer" },
  { label: "EVA", href: "/products?category=EVA#grades-explorer" },
  { label: "Masterbatch", href: "/products/masterbatch-additives" },
];

export const MaterialFinder: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedApp, setSelectedApp] = useState<string>("packaging");
  const [selectedMethod, setSelectedMethod] = useState<string>("");

  const handleStep1Select = (id: string) => {
    setSelectedApp(id);
    setCurrentStep(2);
  };

  const handleStep2Select = (method: string) => {
    setSelectedMethod(method);
    setCurrentStep(3);
  };

  const handleReset = () => {
    setCurrentStep(1);
    setSelectedMethod("");
  };

  const rec = recommendationsByApp[selectedApp] || recommendationsByApp.packaging;

  return (
    <section
      id="material-finder"
      className="relative w-full py-12 sm:py-18 md:py-24 text-gray-900 overflow-hidden bg-gray-100 transition-colors duration-300"
      aria-labelledby="material-finder-title"
    >
      {/* Subtle Consistent Chemical Background Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/backgrounds/bg2.png"
          alt="Material Finder Industrial Background"
          fill
          className="object-cover object-right md:object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-white/75 bg-gradient-to-r from-white/95 via-white/85 to-white/60 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          {/* Left Guide Information */}
          <div className="max-w-xl text-left no-justify">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] sm:tracking-[0.24em] text-primary">
              Interactive Polymer Finder
            </p>
            <h2
              id="material-finder-title"
              className="mt-2.5 sm:mt-4 text-2xl sm:text-4xl md:text-5xl font-light text-gray-900 leading-tight tracking-tight"
            >
              Find the <span className="text-primary font-semibold">Right Material</span>
            </h2>
            <p className="mt-3 sm:mt-5 text-sm sm:text-base leading-relaxed text-gray-700">
              Select your end-use or jump straight to a polymer family — covering prime PP, PE,
              PET, PVC, PS (GPPS/HIPS), EVA, and Masterbatch allocations.
            </p>

            {/* Stepper Progress Indicator */}
            <div className="mt-6 sm:mt-8 flex items-center gap-2.5 sm:gap-3" aria-label="Finder progress">
              <span
                className={`grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full border text-xs sm:text-sm font-semibold transition-colors ${
                  currentStep >= 1
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-gray-400/80 bg-white/90 text-gray-700"
                }`}
              >
                1
              </span>
              <span className="bg-gray-300 h-px w-8 sm:w-10" />

              <span
                className={`grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full border text-xs sm:text-sm font-semibold transition-colors ${
                  currentStep >= 2
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-gray-400/80 bg-white/90 text-gray-700"
                }`}
              >
                2
              </span>
              <span className="bg-gray-300 h-px w-8 sm:w-10" />

              <span
                className={`grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full border text-xs sm:text-sm font-semibold transition-colors ${
                  currentStep >= 3
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-gray-400/80 bg-white/90 text-gray-700"
                }`}
              >
                3
              </span>
            </div>

            {/* Quick Polymer Family Pills (Includes PET, PS, Masterbatch) */}
            <div className="mt-6 pt-5 border-t border-gray-200/80">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                Quick Browse by Polymer Family:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_POLYMER_FAMILIES.map((fam) => (
                  <Link
                    key={fam.label}
                    href={fam.href}
                    className="px-2.5 py-1.5 rounded-lg bg-white/90 border border-gray-200 text-xs font-bold text-navy hover:border-primary hover:text-primary transition-colors shadow-2xs"
                  >
                    {fam.label}
                  </Link>
                ))}
              </div>
            </div>

            <p className="mt-4 sm:mt-5 text-[11px] sm:text-xs leading-normal text-gray-600">
              Recommendations are indicative starting points. Final suitability depends on grade TDS, processing conditions, and end use.
            </p>
          </div>

          {/* Right Interactive Card */}
          <div className="bg-white p-5 sm:p-7 md:p-9 text-gray-900 shadow-xl rounded-2xl no-justify text-left">
            {currentStep === 1 && (
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-primary-darker">
                      Step 1 of 3
                    </p>
                    <h3 className="mt-1 sm:mt-2 text-xl sm:text-2xl font-normal text-gray-900">
                      What are you manufacturing?
                    </h3>
                  </div>
                </div>

                <div className="mt-5 sm:mt-7 grid gap-2.5 sm:gap-3 sm:grid-cols-2">
                  {step1Options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleStep1Select(opt.id)}
                      className="group flex min-h-[72px] sm:min-h-20 items-start gap-3 sm:gap-4 border border-gray-200 rounded-xl p-3 sm:p-3.5 text-left transition-all hover:border-primary hover:shadow-sm cursor-pointer active:scale-98"
                    >
                      <span className="grid h-9 w-9 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-darker transition-colors group-hover:bg-primary group-hover:text-white">
                        <Icon name={opt.icon} className="w-5 h-5" />
                      </span>
                      <span>
                        <span className="block font-semibold text-xs sm:text-sm text-gray-900">
                          {opt.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] sm:text-xs leading-snug text-gray-500">
                          {opt.desc}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-primary-darker">
                      Step 2 of 3
                    </p>
                    <h3 className="mt-1 sm:mt-2 text-xl sm:text-2xl font-normal text-gray-900">
                      Processing / Manufacturing Method
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs text-primary-darker hover:underline font-semibold"
                  >
                    &larr; Back
                  </button>
                </div>

                <div className="mt-5 sm:mt-7 grid gap-2.5 sm:gap-3 sm:grid-cols-1">
                  {(step2Options[selectedApp] || []).map((method, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleStep2Select(method)}
                      className="group flex items-center justify-between border border-gray-200 rounded-xl p-3.5 sm:p-4 text-left transition-all hover:border-primary hover:shadow-sm cursor-pointer active:scale-98"
                    >
                      <span className="font-semibold text-xs sm:text-sm text-gray-900">{method}</span>
                      <Icon
                        name="arrow-forward"
                        className="w-4 h-4 sm:w-5 sm:h-5 text-primary group-hover:translate-x-1 transition-transform"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-primary-darker">
                      Step 3 of 3 · Recommended Solution
                    </p>
                    <h3 className="mt-1 sm:mt-2 text-xl sm:text-2xl font-normal text-gray-900">
                      Ideal Polymer Family &amp; Grade Match
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs text-primary-darker hover:underline font-semibold"
                  >
                    Start over
                  </button>
                </div>

                <div className="mt-5 p-4 sm:p-5 bg-gray-50 border border-primary/25 rounded-xl">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-primary font-bold">
                    Primary Match:
                  </p>
                  <h4 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mt-1">
                    {rec.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                    Method selected: <strong className="text-gray-800">{selectedMethod}</strong>.{" "}
                    {rec.specsHint}
                  </p>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <Link
                    href={`/enquiry?product=${encodeURIComponent(rec.enquiryProduct)}`}
                    className="bg-primary text-white px-5 py-3 rounded-lg text-xs sm:text-sm font-semibold hover:bg-primary-darker transition-colors inline-flex items-center justify-center gap-2 active:scale-95 text-center shadow-xs"
                  >
                    <span>Request Grade Quotation</span>
                    <Icon name="arrow-forward" className="w-4 h-4" />
                  </Link>
                  <Link
                    href={rec.catalogHref}
                    className="border border-gray-300 text-gray-800 px-5 py-3 rounded-lg text-xs sm:text-sm font-semibold hover:border-primary transition-colors inline-flex items-center justify-center active:scale-95 text-center"
                  >
                    <span>Browse Matching Grades &amp; TDS</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

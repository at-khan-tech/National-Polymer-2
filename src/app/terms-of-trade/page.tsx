import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Terms of Trade | National Polymers LLC FZ",
  description:
    "Commercial Terms of Trade for National Polymers LLC FZ covering polymer quotations, Incoterms, payment terms, TDS/COA documentation, and direct origin shipments.",
};

export default function TermsOfTradePage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f8fafc] pt-28 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-4">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-semibold">Terms of Trade</span>
          </nav>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-6 text-sm text-gray-700 leading-relaxed">
            <header className="border-b border-gray-100 pb-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-1">
                Commercial Governance
              </p>
              <h1 className="font-montserrat text-2xl sm:text-4xl font-extrabold text-navy">
                Terms of Trade
              </h1>
              <p className="text-xs text-gray-500 mt-2">
                National Polymers LLC FZ · Commercial Headquarters: Dubai, United Arab Emirates
              </p>
            </header>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">1. Quotations &amp; Validity</h2>
              <p>
                All price quotations, allocations, and container availability indications issued through
                our website or trade desk are subject to final written confirmation, producer allocation,
                and market validity windows stated on the formal Proforma Invoice.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">2. Incoterms &amp; Direct Origin Shipments</h2>
              <p>
                National Polymers LLC FZ operates as a commercial headquarters in Dubai, coordinating
                direct containerized sea shipments from producer loading ports (including Saudi Arabia,
                UAE, Oman, Qatar, South Korea, Egypt, Vietnam, India, China, USA, and Europe) to buyer
                destination discharge ports under agreed Incoterms® 2020 (FOB, CFR, or CIF).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">3. Payment Terms</h2>
              <p>
                Standard commercial settlement options include Irrevocable Letter of Credit (LC at sight
                or usance 30–90 days), Cash Against Documents (CAD / DP), or Telegraphic Transfer (TT),
                all strictly subject to credit approval, KYC verification, and agreed commercial
                conditions.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">4. Technical Specifications &amp; Documentation</h2>
              <p>
                Published Melt Flow Rate (MFR), Intrinsic Viscosity (IV), K-Value, and density figures
                are typical refiner values for general evaluation. Binding lot specifications are governed
                by the producer&apos;s batch Certificate of Analysis (COA) issued prior to shipment. Grades
                marked &ldquo;Technical Verification Pending&rdquo; are confirmed with official TDS/COA
                upon commercial enquiry.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">5. Governing Law &amp; Enquiries</h2>
              <p>
                Commercial contracts are governed by the terms specified in the executed Sales Contract
                and Proforma Invoice. For trade desk assistance, email{" "}
                <a href="mailto:info@nationalpolymersfz.com" className="text-primary font-semibold hover:underline">
                  info@nationalpolymersfz.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy | National Polymers LLC FZ",
  description:
    "Privacy Policy for National Polymers LLC FZ covering commercial RFQ enquiries, TDS requests, analytics, and data protection.",
};

export default function PrivacyPolicyPage() {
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
            <span className="text-gray-900 font-semibold">Privacy Policy</span>
          </nav>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-6 text-sm text-gray-700 leading-relaxed">
            <header className="border-b border-gray-100 pb-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-1">
                Legal &amp; Compliance
              </p>
              <h1 className="font-montserrat text-2xl sm:text-4xl font-extrabold text-navy">
                Privacy Policy
              </h1>
              <p className="text-xs text-gray-500 mt-2">
                Effective Date: December 2026 · National Polymers LLC FZ (Dubai, United Arab Emirates)
              </p>
            </header>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">1. Information We Collect</h2>
              <p>
                When you submit a Request for Quotation (RFQ), Technical Data Sheet (TDS) request, or
                contact enquiry on our website, we collect business contact information including your
                full name, company name, business email address, phone/WhatsApp number, destination port,
                country, and polymer grade requirements.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">2. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>To prepare commercial quotations (FOB, CFR, CIF) and supply schedules.</li>
                <li>To provide manufacturer Technical Data Sheets (TDS), Certificates of Analysis (COA), and compliance documentation.</li>
                <li>To coordinate order execution, shipping documentation, and trade desk support.</li>
                <li>To analyze aggregate website performance and improve product discovery.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">3. Analytics &amp; Cookies</h2>
              <p>
                Our website uses Google Analytics (GA4), Google Tag Manager (GTM), and Google Search
                Console to understand catalogue usage, grade searches, and enquiry conversions. These
                tools collect anonymized technical telemetry and do not sell your personal data to third
                parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">4. Data Security &amp; Retention</h2>
              <p>
                Enquiry records are stored in access-controlled database environments and retained only as
                long as necessary for commercial correspondence, contractual compliance, and statutory
                trade record-keeping under UAE law.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-navy">5. Contact Our Data &amp; Trade Desk</h2>
              <p>
                For privacy inquiries, data updates, or deletion requests, please contact National
                Polymers LLC FZ at{" "}
                <a href="mailto:info@nationalpolymersfz.com" className="text-primary font-semibold hover:underline">
                  info@nationalpolymersfz.com
                </a>{" "}
                or Office No 102-10, Shaikha Mhara Building, Al Qusais 2, Dubai, U.A.E.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

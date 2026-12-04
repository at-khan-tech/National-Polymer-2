import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getAllGrades, getAllManufacturers } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function ManufacturersPreviewPage() {
  const [grades, manufacturers] = await Promise.all([
    getAllGrades(),
    getAllManufacturers(),
  ]);

  const gradeCounts = new Map<string, number>();
  for (const g of grades) {
    const key = g.brand.toLowerCase();
    gradeCounts.set(key, (gradeCounts.get(key) || 0) + 1);
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f6f7f9] pt-24 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1400px]">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200 pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-1">
                Consolidated Brand &amp; Logo Directory
              </p>
              <h1 className="font-montserrat text-2xl sm:text-4xl font-extrabold text-navy">
                Global Manufacturers &amp; Sourcing Network
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-gray-600 max-w-2xl">
                Consolidated preview of all {manufacturers.length} manufacturer logos in original colours,
                with separated Headquarters and Country of Production where applicable.
              </p>
            </div>
            <Link
              href="/products#grades-explorer"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-darker transition shrink-0"
            >
              Browse Grades Catalogue &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {manufacturers.map((brand, idx) => {
              const count = gradeCounts.get(brand.name.toLowerCase()) || 0;
              return (
                <Link
                  key={brand.id}
                  href={`/products?brand=${encodeURIComponent(brand.name)}#grades-explorer`}
                  className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs hover:border-primary hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 mb-3">
                      <span>#{String(idx + 1).padStart(2, "0")}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                        {count} Grades
                      </span>
                    </div>
                    <div className="relative h-20 w-full rounded-xl border border-gray-100 bg-white p-3 flex items-center justify-center">
                      <Image
                        src={brand.logoUrl}
                        alt={`${brand.name} official logo`}
                        fill
                        sizes="(max-width: 640px) 220px, 260px"
                        className="object-contain p-2 opacity-100 group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <h2 className="mt-3 text-sm font-extrabold text-navy group-hover:text-primary transition-colors">
                      {brand.name}
                    </h2>
                    <p className="text-[11px] text-gray-500 line-clamp-1">{brand.fullName}</p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-1 text-[11px] text-gray-600">
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-400 font-medium">Production Origin:</span>
                      <span className="font-semibold text-gray-800 text-right">
                        {brand.productionOrigin || brand.origin}
                      </span>
                    </div>
                    {brand.hqOrigin && (
                      <div className="flex justify-between gap-2">
                        <span className="text-gray-400 font-medium">Corporate HQ:</span>
                        <span className="font-semibold text-gray-800 text-right">{brand.hqOrigin}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-gray-400 font-medium">Portfolio:</span>
                      <span className="font-semibold text-primary text-right">
                        {brand.categories.join(" · ")}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

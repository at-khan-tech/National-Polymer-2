export interface ProductDetail {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  overview: string[];
  specs: { property: string; value: string }[];
  subTypes: { name: string; mfi: string; density: string; useCase: string }[];
  applications: string[];
  packaging: string[];
  imageUrl: string;
}

export const PRODUCTS_DATA: ProductDetail[] = [
  {
    slug: "pp",
    name: "Polypropylene (PP)",
    category: "Polyolefins",
    tagline: "Prime PP homopolymer, impact copolymer and random copolymer",
    description:
      "Polypropylene is a versatile thermoplastic offering good chemical resistance, a high melting temperature and a balanced stiffness-to-impact profile. National Polymers supplies prime grades from leading international producers, with selected near-prime and off-spec lots available on enquiry.",
    overview: [
      "PP homopolymer: High stiffness, thermal resistance, and tensile strength; ideal for raffia tape, BOPP film, and injection moulding.",
      "PP impact copolymer: Toughness and impact resistance for applications requiring durability at low temperatures, subject to grade specification.",
      "PP random copolymer: Selected for clarity, gloss, and lower melting temperature in transparent packaging and containers.",
      "Near-prime & off-grade availability: Selected transition lots and industrial grades available on enquiry for compounding and non-critical applications.",
    ],
    specs: [
      { property: "Melt Flow Rate (MFR) (Indicative Range)", value: "0.3 to 70 g/10 min (230°C / 2.16 kg)" },
      { property: "Resin Density", value: "0.900 – 0.910 g/cm³" },
      { property: "Melting Point", value: "160°C – 168°C (homopolymer & impact copolymer); ~140°C – 150°C (random copolymer)" },
      { property: "Tensile Strength at Yield", value: "25 – 38 MPa (grade-dependent)" },
      { property: "Flexural Modulus", value: "1100 – 1600 MPa (homopolymer & impact copolymer, typical); ~800 – 1100 MPa (random copolymer)" },
      { property: "Notched Izod Impact (Impact Copolymer)", value: "Typically 5 – 15 kJ/m² at 23°C (ISO 180/1A, medium-impact grades); sub-zero values per grade TDS" },
    ],
    subTypes: [
      { name: "PP Raffia Grade", mfi: "2.5 – 3.8 g/10 min (230°C/2.16 kg)", density: "0.900 – 0.905 g/cm³", useCase: "Woven tape, sacks, FIBC jumbo bags, monofilament, ropes" },
      { name: "PP Injection Grade", mfi: "10 – 55 g/10 min (230°C/2.16 kg)", density: "0.900 – 0.905 g/cm³", useCase: "Housewares, thin-wall food containers (e.g. APC H151CX), caps & closures" },
      { name: "PP Film Grade (BOPP / TQ)", mfi: "2.0 – 8.0 g/10 min (230°C/2.16 kg)", density: "0.900 – 0.905 g/cm³", useCase: "BOPP and tubular quenched film, flexible packaging, tapes" },
      { name: "PP Thermoforming Sheet", mfi: "1.2 – 3.5 g/10 min (230°C/2.16 kg)", density: "0.900 – 0.905 g/cm³", useCase: "Disposable drinking cups, food trays, container lids" },
    ],
    applications: [
      "Woven tape, sacks and geotextile fabrics",
      "Flexible packaging and BOPP lamination film",
      "Rigid packaging, thin-wall containers, caps and closures",
      "Automotive components, battery cases, and industrial pails",
      "Consumer housewares and appliances",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation", "25 kg PE/PP bags / 1,000 kg FIBC bulk bags"],
    imageUrl: "/images/Product/p1.png",
  },
  {
    slug: "pe",
    name: "Polyethylene (PE - HDPE / LDPE / LLDPE)",
    category: "Polyolefins",
    tagline: "Prime HDPE, MDPE, LDPE, LLDPE and metallocene polyethylene",
    description:
      "Polyethylene represents the largest volume commodity polyolefin globally. National Polymers supplies prime grades from leading international producers, subject to availability, for film extrusion, blow moulding, pipe extrusion, rotational moulding, and injection moulding.",
    overview: [
      "High Density Polyethylene (HDPE): High stiffness, tensile strength, and environmental stress-crack resistance (ESCR) for blow moulding, pipe, and film.",
      "Linear Low Density Polyethylene (LLDPE): High tensile and puncture resistance, elongation, and sealability for high-performance stretch and lamination film.",
      "Low Density Polyethylene (LDPE): Superior optical clarity, flexibility, and melt strength for flexible packaging, heavy-duty sacks, and extrusion coating.",
    ],
    specs: [
      { property: "Melt Index (MI / MFR) (Indicative Range)", value: "0.05 – 50 g/10 min (190°C/2.16 kg); HMW grades also specified at 5 kg (~0.2–3) and 21.6 kg (~6–46)" },
      { property: "Resin Density Range", value: "0.915 – 0.965 g/cm³" },
      { property: "Melting Point", value: "105°C – 135°C (LDPE ~105–115°C, LLDPE ~120–125°C, HDPE ~128–135°C)" },
      { property: "ESCR Performance", value: "High-ESCR grades available for chemical containers & pressure pipe (ASTM D1693; value per grade TDS)" },
      { property: "Elongation at Break", value: "> 500% for pipe and most film grades (specimen- and grade-dependent; ISO 527 / ASTM D882)" },
    ],
    subTypes: [
      { name: "HDPE Blown Film", mfi: "0.05 – 0.10 g/10 min (190°C/2.16 kg); ~8 – 12 (21.6 kg)", density: "0.950 – 0.954 g/cm³", useCase: "Shopping bags, grocery liners, heavy-duty shipping sacks" },
      { name: "HDPE Blow Moulding", mfi: "0.20 – 0.35 g/10 min (190°C/2.16 kg)", density: "0.954 – 0.958 g/cm³", useCase: "Chemical jerrycans, detergent bottles, lube oil cans" },
      { name: "HDPE Pipe PE100 (e.g. BorSafe HE3490-LS)", mfi: "0.25 g/10 min (190°C/5.0 kg)", density: "0.960 g/cm³ (black compound)", useCase: "Potable water, natural gas, pressure piping" },
      { name: "MDPE Pipe PE80 (e.g. BorSafe ME3440)", mfi: "0.80 g/10 min (190°C/5.0 kg)", density: "0.954 g/cm³ (black compound)", useCase: "Medium-density gas, water, and irrigation piping" },
      { name: "LLDPE Film (Butene / Hexene)", mfi: "1.0 – 2.0 g/10 min (190°C/2.16 kg)", density: "0.918 – 0.922 g/cm³", useCase: "Cast stretch wrap, agricultural mulch film, liquid packaging" },
      { name: "LDPE Film & Extrusion Coating", mfi: "0.25 – 8.0 g/10 min (190°C/2.16 kg)", density: "0.917 – 0.925 g/cm³", useCase: "General packaging, garment bags, shrink hoods, extrusion coating" },
    ],
    applications: [
      "Blown film and cast stretch wrapping",
      "Extrusion blow moulding of bottles and jerrycans",
      "Pressure pipes for drinking water and natural gas distribution",
      "Rotomoulded storage tanks and industrial containers",
      "Extrusion coating of paperboard and flexible substrates",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation", "25 kg PE bags / Sea container bulk bags"],
    imageUrl: "/images/Product/p2.png",
  },
  {
    slug: "pvc",
    name: "Polyvinyl Chloride (PVC Resin)",
    category: "Vinyl Polymers",
    tagline: "Prime suspension PVC resin (K57, K67, K70) & paste resin on enquiry",
    description:
      "National Polymers sources prime suspension PVC resin from leading international producers on enquiry, supplying consistent grades for rigid extrusion, calendered sheet, conduit fittings, and specialized compounds.",
    overview: [
      "PVC K67 (Most Popular): Standard suspension resin for rigid pipes, conduits, window profiles, and exterior cladding.",
      "PVC K57 – K59: Lower-K resin for injection moulding of conduit fittings and transparent rigid calendered sheets.",
      "PVC K70: Available-on-enquiry sourcing category for selected cable, wire, hose compounds, and flexible profiles.",
      "Specialty Paste Resin: Available upon specific enquiry and grade confirmation.",
    ],
    specs: [
      { property: "K-Value (ISO 1628-2)", value: "57 to 70 (grade-specific)" },
      { property: "Apparent Bulk Density (ISO 60)", value: "0.48 – 0.60 g/cm³ (grade-dependent; maintained separately from resin density ~1.40 g/cm³)" },
      { property: "Volatile Matter", value: "≤ 0.3%" },
      { property: "Residual VCM", value: "Per producer specification (typically ≤ 1 ppm; some grades ≤ 3–5 ppm, ISO 6401, certified per lot)" },
    ],
    subTypes: [
      { name: "PVC Resin K67", mfi: "K-Value: 67 ± 1", density: "Bulk Density: 0.54 – 0.58 g/cm³", useCase: "Rigid pressure pipes, drainage pipes, window profiles, electrical conduits" },
      { name: "PVC Resin K57 – K59", mfi: "K-Value: 57 – 59", density: "Bulk Density: 0.55 – 0.60 g/cm³", useCase: "Injection conduit fittings, rigid calendered sheets" },
      { name: "PVC Resin K70 (Available on Enquiry)", mfi: "K-Value: 70 ± 1", density: "Bulk Density: 0.50 – 0.55 g/cm³", useCase: "Selected cable, wire, and hose compounds, flexible profiles (on enquiry)" },
    ],
    applications: [
      "Municipal water, irrigation & drainage piping",
      "Architectural window & door profiles, siding, and conduits",
      "Selected wire, cable, and flexible hose compounds (K70 on enquiry)",
      "Rigid packaging blisters and calendered sheets",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation", "25 kg Kraft Paper Bags / 1,000 kg Big Bags"],
    imageUrl: "/images/Product/p3.png",
  },
  {
    slug: "pet",
    name: "Polyethylene Terephthalate (PET Resin)",
    category: "Polyesters",
    tagline: "Prime bottle-grade and sheet-grade PET resin",
    description:
      "National Polymers supplies prime bottle-grade and thermoforming sheet-grade PET resin from certified producers. Sourced for clear water bottles, carbonated beverages, edible oil packaging, and thermoformed articles.",
    overview: [
      "Water Bottle Grade: Exceptional clarity, low acetaldehyde content, optimized for still mineral water.",
      "CSD Beverage Grade: Higher intrinsic viscosity (e.g. Wankai WK-881 0.870 / WK-851 0.880 dL/g) for carbonated soft drink pressure containment.",
      "Hot-Fill Grade: Formulated for heat-set bottles for juices and tea (e.g. Wankai WK-811, IV 0.790 dL/g).",
      "Edible Oil & Sheet Grade: Medium-IV (e.g. WK-821 0.830 dL/g) for edible oil & medical bottles, plus rigid thermoforming sheets.",
    ],
    specs: [
      { property: "Intrinsic Viscosity (IV)", value: "0.760 to 0.880 dL/g (grade-specific; Wankai tolerance ±0.015 dL/g)" },
      { property: "Acetaldehyde Content", value: "≤ 1.0 ppm (chip)" },
      { property: "Melting Point (DSC Peak)", value: "240°C – 252°C (grade-dependent)" },
      { property: "Typical Chip Density (Indicative)", value: "Approx. 1.39 – 1.40 g/cm³ (crystallised chip); amorphous ~1.33 – 1.37 g/cm³ (Specification on Request per lot)" },
    ],
    subTypes: [
      { name: "PET Water Bottle Grade (WK-801 / CZ-302)", mfi: "IV: 0.800 ± 0.015 dL/g", density: "Specification on Request", useCase: "Still mineral water bottles, personal care containers" },
      { name: "PET Edible Oil & Medical Grade (WK-821)", mfi: "IV: 0.830 ± 0.015 dL/g", density: "Specification on Request", useCase: "Edible oil bottles, medical packaging containers" },
      { name: "PET CSD Beverage Grade (WK-851 / WK-881)", mfi: "IV: WK-881 0.870 / WK-851 0.880 dL/g", density: "Specification on Request", useCase: "Carbonated soft drinks (CSD) and pressurized beverage bottles" },
      { name: "PET Hot-Fill & Sheet Grade (WK-811 / APET)", mfi: "IV: 0.760 – 0.800 dL/g", density: "Specification on Request", useCase: "Hot-fill tea/juice bottles (<90°C), extrusion sheet, fruit punnets, clamshells" },
    ],
    applications: [
      "Mineral water and carbonated beverage packaging",
      "Edible oil, condiment, and hot-fill containers",
      "Cosmetic jars and medical/personal care packaging",
      "Thermoformed clamshells, fruit punnets, and blister packs",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation", "Jumbo bags / Bulk delivery on enquiry"],
    imageUrl: "/images/Product/p4.png",
  },
  {
    slug: "ps",
    name: "Polystyrene (PS - GPPS / HIPS)",
    category: "Styrenics",
    tagline: "General Purpose PS (GPPS) & High Impact PS (HIPS) (Available on Enquiry)",
    description:
      "GPPS is used for clear, rigid moulded or extruded articles. HIPS is impact-modified and used for applications such as thermoformed liners, trays and housings, depending on grade.",
    overview: [
      "General Purpose Polystyrene (GPPS): Glass-like optical transparency, high stiffness, and dimensional stability for clear articles and food service items.",
      "High Impact Polystyrene (HIPS): Impact-modified with polybutadiene rubber for robust toughness, thermoformed refrigerator liners, and electronics housings.",
    ],
    specs: [
      { property: "Melt Flow Rate (MFR) (Indicative Range)", value: "2.0 – 18 g/10 min at 200°C / 5.0 kg (ISO 1133 polystyrene condition; see grade TDS)" },
      { property: "Typical Density", value: "1.040 – 1.050 g/cm³" },
      { property: "Vicat Softening Temperature", value: "88°C – 102°C (ISO 306 / ASTM D1525)" },
      { property: "Izod Impact Strength (HIPS)", value: "80 – 120 J/m (notched, 23°C, ASTM D256)" },
    ],
    subTypes: [
      { name: "GPPS Injection Grade (e.g. SABIC PS 125)", mfi: "9.0 g/10 min (200°C/5.0 kg panel; 230°C/2.16 kg per 2022 TDS)", density: "1.050 g/cm³", useCase: "Cosmetic containers, cutlery, clear rigid moulded housewares" },
      { name: "GPPS Clear Extrusion (Available on Enquiry)", mfi: "Per grade TDS (200°C/5.0 kg)", density: "1.040 – 1.050 g/cm³", useCase: "Diffuser sheets, picture frames, disposable drinking cups (on enquiry)" },
      { name: "HIPS Extrusion Sheet (e.g. SABIC PS 330)", mfi: "4.0 g/10 min (200°C/5.0 kg)", density: "1.040 g/cm³", useCase: "Refrigerator liners, dairy containers, disposable food trays" },
      { name: "HIPS Injection Grade (Available on Enquiry)", mfi: "Indicative 6 – 12 g/10 min (200°C/5.0 kg)", density: "1.040 – 1.050 g/cm³", useCase: "Appliance housings, toys, consumer goods (on enquiry)" },
    ],
    applications: [
      "Food service disposables & dairy packaging",
      "Consumer electronics & appliance housings",
      "Extruded diffuser sheets, signage boards, and photo frames",
      "Rigid containers and cutlery",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation"],
    imageUrl: "/images/Product/p5.png",
  },
  {
    slug: "engineering-plastics",
    name: "Engineering Plastics (ABS, PC, POM, PA)",
    category: "Engineering Thermoplastics",
    tagline: "ABS, PC, PA and POM for technical moulding applications (Available on Enquiry)",
    description:
      "National Polymers supplies prime engineering thermoplastics on enquiry for high-demand technical moulding. ABS delivers a balanced toughness and surface finish; Polycarbonate (PC) offers impact resistance and optical clarity; Polyamides (PA6/PA66) provide mechanical strength and wear resistance; and Polyoxymethylene (POM) provides low-friction precision performance.",
    overview: [
      "ABS: Balanced toughness and surface finish for tool housings, automotive trim, and consumer electronics.",
      "Polycarbonate (PC): High impact resistance and optical transparency for safety shields, LED diffusers, and technical mouldings (UL 94 V-0 only for flame-retardant grades, at UL Yellow Card thickness).",
      "Polyamides (PA6 / PA66): Mechanical strength, thermal endurance, and glass-filled compounds for structural components.",
      "POM (Acetal): Low coefficient of friction and high dimensional stability for precision gears and conveyor components.",
    ],
    specs: [
      { property: "Tensile Modulus (Indicative)", value: "2200 – 3000 MPa (unfilled ABS, PC, POM); 6000 – 10000 MPa (PA-GF30, dry)" },
      { property: "Heat Deflection Temp (HDT @ 1.8 MPa)", value: "ABS ~94°C, POM ~104°C, PC ~124°C, PA6-GF30 ~210°C (ISO 75 / ASTM D648)" },
      { property: "Flammability Rating", value: "HB to UL94 V-0 (grade & thickness specific per UL Yellow Card)" },
    ],
    subTypes: [
      { name: "ABS Injection Grade (On Enquiry)", mfi: "MFR 15 – 30 g/10 min (220°C/10 kg)", density: "1.040 – 1.060 g/cm³", useCase: "Tool housings, automotive interior trim, appliance enclosures" },
      { name: "PC Optical & General Purpose (On Enquiry)", mfi: "MVR 8 – 22 cm³/10 min (300°C/1.2 kg)", density: "1.200 g/cm³", useCase: "Safety goggles, LED lighting diffusers, headlamps" },
      { name: "PA6 / PA66 GF30 Reinforced (On Enquiry)", mfi: "Per compound TDS (MVR at 275°C/5 kg)", density: "1.360 g/cm³", useCase: "Under-the-hood automotive parts, power tool bodies, precision gears" },
      { name: "POM Copolymer (On Enquiry)", mfi: "9.0 g/10 min (190°C/2.16 kg), typical medium-flow", density: "1.410 g/cm³", useCase: "Precision gears, conveyor components, fuel system valves" },
    ],
    applications: [
      "Automotive exterior, interior, and under-the-hood components",
      "Power tool housings, gears, and industrial machinery parts",
      "Lighting diffusers, transparent shields, and electrical enclosures",
      "Precision conveyor chains, valves, and mechanical gears",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation"],
    imageUrl: "/images/Product/p6.png",
  },
  {
    slug: "eva",
    name: "Ethylene Vinyl Acetate (EVA)",
    category: "Specialty Copolymers",
    tagline: "Prime EVA copolymers (15% – 28% VA) for foams, footwear, compounding & adhesives",
    description:
      "National Polymers supplies prime Ethylene Vinyl Acetate (EVA) copolymers from Middle East and Asian producers. Formulated for footwear mid-soles, foaming, injection moulding, hot-melt adhesives, wire & cable compounding, and specialty film encapsulation (grade-specific).",
    overview: [
      "Vinyl Acetate (VA) Content: Controlled 15% – 28% VA levels balancing flexibility, clarity, and thermal sealing.",
      "Hot-Melt & Compounding Grades: High-MFR grades (15 – 400 g/10 min) for adhesives, rapid bonding, and compounding (grade-specific per producer TDS).",
      "Foaming & Footwear Grades: Consistent cross-linking performance for mid-soles, mats, and cushioned profiles.",
      "Solar & Specialty Encapsulation Grades: Grade-specific copolymer options on enquiry, supported by producer-specific TDS documentation.",
    ],
    specs: [
      { property: "Vinyl Acetate (VA) Content", value: "15% – 28% (grade-specific)" },
      { property: "Melt Flow Rate (MFR) (Indicative Range)", value: "2.0 – 400 g/10 min (190°C / 2.16 kg)" },
      { property: "Typical Density", value: "0.935 – 0.955 g/cm³ (increases with VA content)" },
      { property: "Vicat Softening Point", value: "40°C – 65°C (VA-dependent)" },
    ],
    subTypes: [
      { name: "EVA 18% VA Film & Foam Grade (e.g. Sipchem EVA 2518 CO)", mfi: "2.0 – 2.5 g/10 min (190°C/2.16 kg)", density: "0.935 – 0.940 g/cm³", useCase: "Foams, shoe soles, injection moulding, profile extrusion, compounding" },
      { name: "EVA 28% VA Hot-Melt Grade (e.g. Sipchem EVA 1528 CO, Experimental)", mfi: "15.0 g/10 min (190°C/2.16 kg)", density: "Specification on Request (not published on Sipchem TDS)", useCase: "Hot-melt adhesives, solar encapsulant sheet, compounding (per Sipchem TDS)" },
      { name: "EVA High-Flow Hot-Melt Grade (e.g. Hanwha EVA 1520, 19% VA)", mfi: "400 g/10 min (190°C/2.16 kg)", density: "0.939 g/cm³", useCase: "Hot-melt adhesives (HMA), wax blending, and compound modification (per Hanwha TDS)" },
    ],
    applications: [
      "Footwear mid-soles, EVA foam sheets, and sports mats",
      "Hot-melt adhesives and packaging sealants (grade-specific per producer TDS)",
      "Profile extrusion, injection moulding, and wire/cable compounds",
      "Specialty solar encapsulant film (grade-specific per producer TDS on enquiry)",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation"],
    imageUrl: "/images/Product/p3.png",
  },
  {
    slug: "masterbatch-additives",
    name: "Masterbatch & Functional Additives",
    category: "Compounds & Additives",
    tagline: "Carrier-matched color, TiO₂ white, carbon black, UV & processing masterbatches (Available on Enquiry)",
    description:
      "National Polymers supplies high-dispersion color and functional additive masterbatches on enquiry tailored to PE, PP, PET, and PS processing lines. Specified by carrier resin, grade-specific active pigment/additive concentration, and indicative let-down dosage per supplier TDS.",
    overview: [
      "Carrier Resin Compatibility: LLDPE, LDPE, PP, and universal carriers matched to base polymer melt flow.",
      "White & Black Masterbatch: Indicative high-loading TiO₂ (approx. 50% – 70%) and carbon black (approx. 35% – 50%) formulations — exact concentration is grade-specific per supplier TDS.",
      "Functional Additives: UV stabilizers, slip/antiblock, antioxidant, and processing-aid concentrates.",
      "Indicative Dosage Guidance: Typical let-down ratios (indicatively 1.5% – 5.0%, or up to ~6% in certain pipe carbon-black formulations) vary by grade, resin matrix, and supplier TDS.",
    ],
    specs: [
      { property: "Carrier Resin", value: "LLDPE / LDPE / PP Homopolymer / Universal Carrier" },
      { property: "Additive Concentration (Grade-Specific / Indicative)", value: "Pigment MB: indicatively 30% – 75% loading depending on grade; Additive MB: active content per supplier TDS" },
      { property: "Recommended Dosage (Indicative / Grade-Specific)", value: "Indicatively 1.5% – 5.0% let-down ratio (grade- & process-dependent; confirm against supplier TDS)" },
      { property: "Moisture Content", value: "Per supplier TDS / Certificate of Analysis (COA)" },
    ],
    subTypes: [
      { name: "TiO₂ White Masterbatch (PE / PP Carrier)", mfi: "Indicative dosage: 2% – 5% | Conc: 50% – 70% TiO₂ (grade-specific)", density: "Indicative: 1.50 – 2.00 g/cm³ (per TDS)", useCase: "Blown film, lamination, dairy packaging, woven sacks" },
      { name: "Carbon Black Masterbatch (PE / PP)", mfi: "Indicative dosage: film 2%–4%; pipe 5%–6% | Conc: 35%–50% CB (grade-specific)", density: "Indicative: 1.12 – 1.25 g/cm³ (per TDS)", useCase: "Geomembranes, agricultural mulch, refuse bags; pipe compounds (pre-compounded normally expected for pressure pipe)" },
      { name: "UV & Slip/Antiblock Additive MB (On Enquiry)", mfi: "Dosage & active content grade-specific per supplier TDS | Carrier: LLDPE/PP", density: "Per supplier TDS", useCase: "Outdoor raffia, BOPP film, greenhouse films, high-speed packaging" },
    ],
    applications: [
      "Blown film, cast stretch, and multi-layer packaging",
      "UV-stabilized woven raffia sacks, FIBC jumbo bags, and shade nets",
      "Carbon-black UV protection for geomembranes, mulch & pipes",
      "Injection moulding color matching for housewares and caps",
    ],
    packaging: ["Manufacturer-standard packaging, confirmed at quotation"],
    imageUrl: "/images/Product/p5.png",
  },
  {
    slug: "near-prime",
    name: "Near Prime Resins",
    category: "Near-Prime Resins",
    tagline: "Near-prime and transition lots on enquiry",
    description:
      "Selected near-prime lots are available on enquiry. Properties, packaging, traceability and suitability are reviewed against the customer’s application and the available lot documentation.",
    overview: [
      "Sourced from major petrochemical producers during planned production transition runs.",
      "Container-load availability subject to specific refiner offerings.",
      "Batch Certificate of Analysis (COA) provided with lot specifications.",
      "Suitable for non-critical packaging, housewares, and general moulding applications.",
    ],
    specs: [
      { property: "Commercial Advantage", value: "Cost-effective pricing compared to prime resins" },
      { property: "Lot Documentation", value: "Available Certificate of Analysis (COA) reviewed per enquiry" },
      { property: "Packaging", value: "Original producer 25 kg bags or plain neutral bags" },
    ],
    subTypes: [
      { name: "Near-Prime HDPE Film", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Carrier bags, bin liners, composite film (subject to lot qualification)" },
      { name: "Near-Prime PP Injection", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Housewares, utility crates, storage bins" },
      { name: "Near-Prime LLDPE Film", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Agricultural film, industrial packaging, secondary liners" },
    ],
    applications: [
      "Retail carrier bags & general film extrusion",
      "Utility household items and furniture",
      "Non-critical injection and blow moulded items",
    ],
    packaging: ["25 kg original manufacturer bags", "Sea containers (24-26 MT)"],
    imageUrl: "/images/Product/p1.png",
  },
  {
    slug: "off-grade",
    name: "Off Grade / Off Spec Resins",
    category: "Off-Grade & Industrial Lots",
    tagline: "Off-grade pellets for selected industrial and compounding applications",
    description:
      "National Polymers supplies off-grade polymer pellets for selected industrial, compounding, and non-critical conversion applications. Available lots are documented with MFR, density, colour, packaging, and batch inspection data.",
    overview: [
      "Off-grade pellets for masterbatch carriers and polymer compounding (subject to lot suitability).",
      "Industrial pellets for heavy mouldings, utility containers, and composite articles.",
      "Lot documentation, packaging photos, and moisture data provided on enquiry.",
    ],
    specs: [
      { property: "Availability", value: "Spot lots and contractual deliveries on enquiry" },
      { property: "Lot Data", value: "Batch inspection reports and available COA provided" },
      { property: "Commercial Value", value: "Competitively indexed for conversion economics" },
    ],
    subTypes: [
      { name: "Off-Grade PP Pellets", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Compounding, industrial moulding, utility products" },
      { name: "Off-Grade PE Pellets", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Pipe compounding, thick-wall extrusion, industrial bins" },
      { name: "Transition Polymer Pellets", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Blending, masterbatch compounding, secondary extrusion" },
    ],
    applications: [
      "Polymer compounding and masterbatch base formulations",
      "Heavy-duty utility crates, containers, and non-pressure conduits",
      "Agricultural and industrial thick-gauge mouldings",
    ],
    packaging: ["Big Bags", "Loose bulk in 40ft HC containers", "Gaylord boxes"],
    imageUrl: "/images/Product/p2.png",
  },
  {
    slug: "recycled",
    name: "Recycled Polymers",
    category: "Recycled Polymers",
    tagline: "Selected PCR and PIR materials on enquiry",
    description:
      "National Polymers sources and supplies selected post-consumer (PCR) and post-industrial (PIR) recycled granules and hot-washed flakes on enquiry. Material properties, colour, filtration, and documentation are provided per specific lot.",
    overview: [
      "Recycled HDPE (rHDPE): Non-food blow moulding and injection applications (natural, blue, black).",
      "Recycled LLDPE (rLLDPE): Secondary films, garbage bags, and agricultural sheeting.",
      "Recycled PP (rPP): Crates, logistics pallets, and heavy utility mouldings.",
      "Hot-Washed rPET Flakes: Documented clear and blue flakes for strapping and fiber applications.",
    ],
    specs: [
      { property: "Material Source", value: "Post-Consumer (PCR) & Post-Industrial (PIR) streams" },
      { property: "Filtration Spec", value: "Documented mesh filtration per supplier test report" },
      { property: "Moisture Content", value: "Batch-tested moisture verification" },
    ],
    subTypes: [
      { name: "rHDPE Pellets (Natural / Blue)", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Non-food containers, pails, non-critical blow moulding" },
      { name: "rLLDPE Film Pellets", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Garbage bags, agricultural sheeting, tarpaulins" },
      { name: "rPP Injection Pellets", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Logistics crates, pallets, utility mouldings" },
      { name: "Hot-Washed rPET Flakes", mfi: "Values vary by lot", density: "Request available batch data", useCase: "Polyester staple fiber, strapping bands (moisture & contamination data on request)" },
    ],
    applications: [
      "Plastic pallets, crates, and logistics bins",
      "Refuse sacks, garden mulch, and construction liners",
      "Agricultural irrigation conduits (non-pressure)",
      "Polyester staple fiber (PSF) and strapping bands",
    ],
    packaging: ["25 kg PP Woven Bags", "1000 kg Jumbo Bags with liners"],
    imageUrl: "/images/Product/p4.png",
  },
];

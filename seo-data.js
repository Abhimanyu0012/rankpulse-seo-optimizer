// 2026 SEO & Keyword Intelligence Dataset
// Sources: Google Search Status Dashboard (verified Dec 2026), FirstPageSage, Ahrefs, SparkToro/Similarweb, Backlinko, India D2C SEO case studies.

window.RANKPULSE_DATA = {
  // Verified 2026 Google Algorithm Updates (Search Status Dashboard, as of Dec 20, 2026)
  updates2026: [
    { date: "Dec 16, 2026 (Ongoing)", name: "January 2027 Core Update (Pre-announced)", type: "core", note: "Early rollout signal heading into Jan 2027; wait 7 days post-completion before diagnosing shifts." },
    { date: "Dec 2 – Dec 18, 2026", name: "December 2026 Core Update", type: "core", note: "16-day broad core re-evaluation emphasizing first-hand E-E-A-T and helpfulness." },
    { date: "Dec 8 – Dec 9, 2026", name: "December 2026 Spam Update", type: "spam", note: "28-hour SpamBrain update targeting scaled content abuse and expired-domain abuse." },
    { date: "Nov 10 – Nov 24, 2026", name: "November 2026 Core Update", type: "core", note: "14-day core update; major volatility in informational & affiliate SERPs." },
    { date: "Sep 24 – Oct 8, 2026", name: "September 2026 Spam Update", type: "spam", note: "13-day spam cleanup targeting link spam and site reputation abuse." },
    { date: "May 21 – Jun 2, 2026", name: "May 2026 Core Update", type: "core", note: "11-day core update strengthening AI Overview grounding & entity signals." },
    { date: "Mar 27 – Apr 8, 2026", name: "March 2026 Core Update", type: "core", note: "12-day broad core rollout." },
    { date: "Feb 5 – Feb 26, 2026", name: "February 2026 Discover Core Update", type: "discover", note: "21-day specialized Discover feed quality update." }
  ],

  // 2026 CTR by Position (FirstPageSage / Backlinko synthesis)
  ctrCurve: [
    { pos: 1, noAio: 22.6, withAio: 3.6 },
    { pos: 2, noAio: 11.4, withAio: 2.5 },
    { pos: 3, noAio: 7.2,  withAio: 1.8 },
    { pos: 4, noAio: 4.8,  withAio: 1.2 },
    { pos: 5, noAio: 3.4,  withAio: 0.9 },
    { pos: 6, noAio: 2.4,  withAio: 0.7 },
    { pos: 7, noAio: 1.8,  withAio: 0.5 },
    { pos: 8, noAio: 1.2,  withAio: 0.4 },
    { pos: 9, noAio: 0.9,  withAio: 0.3 },
    { pos: 10, noAio: 0.7, withAio: 0.3 }
  ],

  // Vertical Keyword Generation Templates (Winning vs Trap patterns)
  verticals: {
    d2c_skincare: {
      label: "India D2C — Skincare & Beauty",
      defaultSeed: "niacinamide serum",
      winningModifiers: [
        { pattern: "10% {seed} for oily acne prone skin india", intent: "Commercial", kd: 28, aioRisk: "Low", page: "PDP / Formulation Page", impact: 9, conf: 9, ease: 8, why: "Clinical % + skin-type modifier beats generic head terms and converts 3x better." },
        { pattern: "best {seed} for open pores and dark spots", intent: "Commercial", kd: 34, aioRisk: "Medium", page: "Routine Hub → Bundle", impact: 9, conf: 8, ease: 7, why: "Problem-led Indian consumer query; pairs well with a 3-step routine bundle." },
        { pattern: "{seed} under 500 india", intent: "Transactional", kd: 24, aioRisk: "Low", page: "Price-Filter Collection", impact: 8, conf: 9, ease: 9, why: "Wallet modifier signals high purchase readiness and dodges high-DA broad terms." },
        { pattern: "{seed} vs salicylic acid for acne marks", intent: "Commercial / GEO", kd: 31, aioRisk: "Medium", page: "Comparison Guide (Table + FAQ)", impact: 8, conf: 8, ease: 8, why: "Structured comparison tables have high AI Overview citation rate." },
        { pattern: "beginner friendly {seed} for sensitive skin", intent: "Commercial", kd: 22, aioRisk: "Low", page: "PDP + Quiz Funnel", impact: 8, conf: 8, ease: 9, why: "Low competition long-tail with strong conversion intent." },
        { pattern: "fragrance free {seed} humid weather india", intent: "Commercial", kd: 19, aioRisk: "Low", page: "Collection / Guide", impact: 7, conf: 9, ease: 9, why: "Climate + formulation modifier pioneered by ingredient-led Indian D2C brands." }
      ],
      trapModifiers: [
        { pattern: "what is {seed}", intent: "Informational (Trap)", kd: 78, aioRisk: "Critical (Zero-Click)", page: "AVOID AS PRIMARY", why: "68%+ zero-click rate + AI Overview answers immediately; dominated by Healthline/WebMD." },
        { pattern: "buy {seed} online", intent: "Broad Transactional (Trap)", kd: 89, aioRisk: "Low (Marketplace Wall)", page: "AVOID FOR NEW SITES", why: "Nykaa, Amazon India & Flipkart hold an insurmountable Domain Authority wall." },
        { pattern: "{seed} benefits", intent: "Informational (Trap)", kd: 72, aioRisk: "Critical (Zero-Click)", page: "AVOID", why: "High volume vanity traffic with near-zero purchase intent." }
      ]
    },
    b2b_saas: {
      label: "B2B SaaS & Tech Tools",
      defaultSeed: "crm software",
      winningModifiers: [
        { pattern: "best {seed} alternative to salesforce for small business", intent: "Commercial (BoFU)", kd: 36, aioRisk: "Low", page: "Competitor Alternative Page", impact: 10, conf: 9, ease: 7, why: "Zoho-style BoFU comparison captures buyers ready to switch." },
        { pattern: "free {seed} template / calculator", intent: "Lead Magnet", kd: 29, aioRisk: "Low", page: "Interactive Free Tool", impact: 9, conf: 8, ease: 7, why: "Free utility tools earn natural backlinks and top-converting signups." },
        { pattern: "{seed} pricing in india for 10 users", intent: "Transactional", kd: 25, aioRisk: "Low", page: "Pricing & ROI Page", impact: 9, conf: 9, ease: 8, why: "Price + team size modifier filters out non-buyers." },
        { pattern: "{seed} with whatsapp integration india", intent: "Commercial", kd: 27, aioRisk: "Low", page: "Integration Landing Page", impact: 9, conf: 8, ease: 8, why: "Feature-specific Indian workflow query with high demo-booking rate." },
        { pattern: "{seed} for real estate agents / clinics", intent: "Commercial", kd: 30, aioRisk: "Low", page: "Industry Solution Page", impact: 8, conf: 8, ease: 8, why: "Verticalized use-case page avoids competing on generic head terms." }
      ],
      trapModifiers: [
        { pattern: "what is {seed}", intent: "Informational (Trap)", kd: 86, aioRisk: "Critical (Zero-Click)", page: "AVOID", why: "AI Overview + HubSpot/Salesforce Wikipedia-style pages take 95% of visibility." },
        { pattern: "best {seed}", intent: "Head Term (Trap)", kd: 91, aioRisk: "High (Aggregators)", page: "AVOID FOR NEW SITES", why: "G2, Capterra, and Forbes dominate top 10." }
      ]
    },
    local_service: {
      label: "Local Services / AutoCare / Clinics",
      defaultSeed: "ceramic coating",
      winningModifiers: [
        { pattern: "{seed} price in chandigarh", intent: "Local Transactional", kd: 18, aioRisk: "Low", page: "City Service + Pricing Page", impact: 10, conf: 9, ease: 9, why: "Price + City words have the lowest competition and highest call/WhatsApp intent." },
        { pattern: "best {seed} studio near me", intent: "Local Pack", kd: 22, aioRisk: "Low", page: "Google Business Profile + LP", impact: 10, conf: 9, ease: 8, why: "Triggers Google Map Pack where GBP reviews and NAP consistency win." },
        { pattern: "{seed} vs ppf cost for suv india", intent: "Commercial / GEO", kd: 24, aioRisk: "Medium", page: "Comparison Guide + Quote Form", impact: 8, conf: 9, ease: 9, why: "Educates high-ticket buyers comparing options before booking." },
        { pattern: "how long does {seed} last in indian heat", intent: "Mid-Funnel GEO", kd: 16, aioRisk: "Medium", page: "First-Hand Proof Case Study", impact: 7, conf: 8, ease: 9, why: "Demonstrates local expertise & E-E-A-T with real customer vehicle photos." }
      ],
      trapModifiers: [
        { pattern: "what is {seed}", intent: "Informational (Trap)", kd: 62, aioRisk: "Critical (Zero-Click)", page: "AVOID", why: "National blogs and AI answers capture the click; zero local booking intent." },
        { pattern: "{seed} diy kit", intent: "Wrong Audience (Trap)", kd: 45, aioRisk: "Low", page: "AVOID FOR STUDIO", why: "Attracts DIY Amazon shoppers instead of high-ticket local service bookings." }
      ]
    },
    health_fitness: {
      label: "Health, Nutrition & Supplements",
      defaultSeed: "whey protein",
      winningModifiers: [
        { pattern: "lab tested {seed} without heavy metals india", intent: "Commercial (Trust)", kd: 32, aioRisk: "Low", page: "Lab Report + PDP", impact: 10, conf: 9, ease: 7, why: "High E-E-A-T trust modifier; directly addresses Indian buyer skepticism." },
        { pattern: "lactose free {seed} for beginners digestion", intent: "Commercial", kd: 26, aioRisk: "Low", page: "Use-Case Collection", impact: 8, conf: 8, ease: 8, why: "Problem-specific long-tail converts far better than broad supplement terms." },
        { pattern: "calories and protein in 1 bowl dal tadka", intent: "Programmatic ToFU", kd: 21, aioRisk: "Medium", page: "Programmatic Nutrition DB", impact: 8, conf: 8, ease: 7, why: "HealthifyMe playbook: localized Indian food queries build massive top-of-funnel app installs." },
        { pattern: "{seed} vs plant protein for fat loss", intent: "Commercial / GEO", kd: 34, aioRisk: "Medium", page: "Comparison Guide", impact: 8, conf: 8, ease: 8, why: "Clean comparison tables earn AI Overview citations and internal links to SKUs." }
      ],
      trapModifiers: [
        { pattern: "best {seed} in india", intent: "Affiliate Wall (Trap)", kd: 84, aioRisk: "High", page: "AVOID EARLY", why: "YMYL (Your Money Your Life) + media publishers dominate." },
        { pattern: "is {seed} safe", intent: "YMYL Informational (Trap)", kd: 79, aioRisk: "Critical (Zero-Click)", page: "AVOID", why: "Strict medical E-E-A-T wall + instant AI Overview summary." }
      ]
    },
    edtech: {
      label: "EdTech, Courses & Coaching",
      defaultSeed: "digital marketing course",
      winningModifiers: [
        { pattern: "{seed} fees and syllabus in chandigarh", intent: "Local Commercial", kd: 24, aioRisk: "Low", page: "City Course + Syllabus PDF", impact: 9, conf: 9, ease: 9, why: "Fees + syllabus + city captures high-intent students ready to book counseling." },
        { pattern: "{seed} with live meta ads projects for freshers", intent: "Commercial", kd: 21, aioRisk: "Low", page: "Curriculum Landing Page", impact: 9, conf: 8, ease: 9, why: "Outcome & proof modifier differentiates from generic aggregator lists." },
        { pattern: "mba vs {seed} salary scope india 2026", intent: "Comparison / GEO", kd: 29, aioRisk: "Medium", page: "Career Comparison Hub", impact: 8, conf: 8, ease: 8, why: "Fresh year + salary comparison queries drive high counseling leads." }
      ],
      trapModifiers: [
        { pattern: "free {seed}", intent: "Zero-LTV (Trap)", kd: 76, aioRisk: "High", page: "AVOID FOR PAID COHORTS", why: "Attracted users only want free certificates; destroys lead-to-enrollment rate." },
        { pattern: "what is digital marketing", intent: "Informational (Trap)", kd: 92, aioRisk: "Critical (Zero-Click)", page: "AVOID", why: "Impossible authority barrier + 70%+ zero-click SERP." }
      ]
    }
  },

  // Real Brand Playbooks (What Works vs What Fails)
  brands: [
    {
      id: "minimalist",
      name: "Minimalist",
      category: "India D2C Skincare",
      pillar: "Ingredient-Led & Clinical Transparency SEO",
      summary: "Shifted Indian skincare search away from vague 'glow/fairness' head terms to exact active-ingredient & percentage queries.",
      works: [
        "Exact formulation PDPs ('10% Niacinamide Serum', 'AHA BHA 32% Peeling Solution')",
        "Skin concern + climate long-tails ('sunscreen for oily acne-prone skin')",
        "Ingredient combination guides linking directly to 3-step routine bundles",
        "Doctor/formulation science backing (strong E-E-A-T signals)"
      ],
      fails: [
        "Chasing generic head terms like 'glow cream' or 'buy face wash online'",
        "Publishing thin 'What is Vitamin C' blogs without linking to product formulations",
        "Copy-pasting third-party manufacturer product descriptions"
      ],
      winningKeywords: ["10% niacinamide serum for oily skin", "salicylic acid cleanser under 500", "ceramide barrier repair moisturizer india"],
      avoidKeywords: ["what is hyaluronic acid", "buy serum online", "best glow cream"]
    },
    {
      id: "nykaa",
      name: "Nykaa",
      category: "Beauty & Fashion Marketplace",
      pillar: "Content-to-Commerce + UGC + Faceted Crawl Control",
      summary: "Captures 5M+ monthly organic visits by owning every commercial-investigation query and embedding massive UGC review depth.",
      works: [
        "Skin-tone & Indian-context guides ('best lipstick shades for dusky skin')",
        "Embedded Q&A + verified buyer reviews adding fresh long-tail keywords on PDPs",
        "Strict canonical & robots governance on faceted filter URLs (?sort=, ?price=)",
        "Editorial buying guides (Beauty Book) feeding internal PageRank to categories"
      ],
      fails: [
        "Letting e-commerce filter combinations get indexed (causes massive crawl bloat)",
        "Leaving category pages with zero editorial context below the product grid"
      ],
      winningKeywords: ["lipstick shades for dusky indian skin", "sunscreen for humid weather india", "nykaa pink friday sale deals"],
      avoidKeywords: ["uncontrolled ?sort=price-asc filter URLs", "empty thin tag pages"]
    },
    {
      id: "healthifyme",
      name: "HealthifyMe",
      category: "Health & Fitness Tech",
      pillar: "Localized Programmatic SEO & Nutrition Databases",
      summary: "Built thousands of structured pages around Indian regional dishes that global fitness apps ignored.",
      works: [
        "Hyper-localized programmatic pages ('calories in 1 idli', 'protein in dal makhani')",
        "Structured nutrition tables (highly cited inside 2026 AI Overviews)",
        "Medical-reviewed Indian lifestyle guides (PCOS diet plan, gestational diabetes)"
      ],
      fails: [
        "Writing generic US-centric keto/salad blogs already dominated by Healthline",
        "Publishing unreviewed health claims (fails Google YMYL / E-E-A-T)"
      ],
      winningKeywords: ["calories in 1 masala dosa", "indian pcos vegetarian diet chart", "protein in 100g paneer"],
      avoidKeywords: ["how to lose weight fast", "what is keto diet"]
    },
    {
      id: "zoho",
      name: "Zoho",
      category: "Global B2B SaaS (India-Born)",
      pillar: "BoFU Competitor Alternatives & Free Utility Tools",
      summary: "Scaled globally without massive VC ad burn by owning switching-intent keywords and free browser tools.",
      works: [
        "Competitor-alternative pages ('best Salesforce alternative', 'QuickBooks replacement')",
        "Free interactive utility tools ('free GST invoice generator', 'payroll calculator')",
        "Separate focused product hubs (CRM, Books, Desk) avoiding topical dilution"
      ],
      fails: [
        "Trying to rank a single homepage for 20 different SaaS categories",
        "Ignoring high-intent '[Competitor] pricing / alternative' queries"
      ],
      winningKeywords: ["free gst invoice generator india", "best salesforce alternative for smbs", "zoho books vs tally prime"],
      avoidKeywords: ["what is crm", "business software"]
    },
    {
      id: "lenskart",
      name: "Lenskart",
      category: "Omnichannel Eyewear D2C",
      pillar: "Hyper-Local GBP + Feature-Specific Search",
      summary: "Bridged online SEO with offline store visits via localized landing pages and feature-led frame queries.",
      works: [
        "Thousands of optimized Google Business Profiles ('optometrist near me')",
        "City + locality store pages with consistent NAP (Name, Address, Phone)",
        "Feature-based product categories ('blue light blocking computer glasses', 'progressive lenses')"
      ],
      fails: [
        "Inconsistent store hours/addresses across directories (hurts Local Pack prominence)",
        "Relying only on brand-name searches outside Tier-1 metros"
      ],
      winningKeywords: ["eye test near me", "blue light blocking glasses india", "lenskart store in chandigarh sector 17"],
      avoidKeywords: ["glasses", "buy spectacles"]
    },
    {
      id: "autocare_local",
      name: "Local Service / AutoCare Blueprint",
      category: "Local Lead Gen (Your Practice Niche)",
      pillar: "City + Price Modifiers + Proof-Backed GBP",
      summary: "How local clinics, salons, and auto-detailing studios beat national directories on high-ticket bookings.",
      works: [
        "Explicit pricing + city pages ('ceramic coating price in chandigarh', 'dental implant cost kannur')",
        "Before/After photo proof + authentic customer Google reviews (Prominence signal)",
        "Comparison guides answering local objections ('PPF vs Ceramic Coating in Indian heat')"
      ],
      fails: [
        "Targeting national informational queries ('how to wash a car')",
        "Leaving Google Business Profile incomplete or neglecting review velocity"
      ],
      winningKeywords: ["ceramic coating price chandigarh", "car detailing studio near me", "ppf vs ceramic coating cost india"],
      avoidKeywords: ["how to clean car interior", "best car polish diy"]
    }
  ]
};

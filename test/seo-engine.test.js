const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../seo-engine.js");

test("parseGscCsv handles real Google Search Console header export with quoted commas", () => {
  const csv = [
    "Top queries,Clicks,Impressions,CTR,Position",
    '"10% niacinamide serum, oily skin",48,"4,200",1.14%,11.4',
    '"what is niacinamide",12,"14,000",0.09%,18.5',
    '"niacinamide serum",210,"5,400",3.89%,5.2'
  ].join("\n");

  const res = E.parseGscCsv(csv);
  assert.equal(res.error, null);
  assert.equal(res.summary.total, 3);
  assert.equal(res.summary.quickWins, 1);
  assert.equal(res.summary.traps, 1);
  assert.equal(res.summary.quickWinImpr, 4200);
  assert.equal(res.rows[0].query, "10% niacinamide serum, oily skin");
});

test("parseGscCsv rejects empty or malformed CSV cleanly", () => {
  const empty = E.parseGscCsv("   ");
  assert.ok(empty.error);
  const badHeader = E.parseGscCsv("Foo,Bar,Baz\n1,2,3");
  assert.ok(badHeader.error);
});

test("generateKeywordMatrix filters by cluster and intent and flags default seed", () => {
  const mockVert = {
    defaultSeed: "niacinamide serum",
    winningModifiers: [
      { pattern: "{seed} under 500 india", intent: "Transactional", kd: 24, aioRisk: "Low", page: "Collection", impact: 8, conf: 9, ease: 9, why: "Wallet" },
      { pattern: "{seed} vs salicylic acid", intent: "Commercial / GEO", kd: 31, aioRisk: "Medium", page: "Guide", impact: 8, conf: 8, ease: 8, why: "GEO" }
    ],
    trapModifiers: [
      { pattern: "what is {seed}", intent: "Informational (Trap)", kd: 78, aioRisk: "Critical", page: "AVOID", why: "Zero-click" }
    ]
  };

  const res = E.generateKeywordMatrix(mockVert, "", "winning", "transactional");
  assert.equal(res.usedDefaultSeed, true);
  assert.equal(res.visible.length, 1);
  assert.equal(res.visible[0].keyword, "niacinamide serum under 500 india");
});

test("scorePageAudit gives 0 GEO points for empty body and 100/100 for fully optimized draft", () => {
  const emptyBody = E.scorePageAudit({
    kw: "10% niacinamide serum",
    slug: "/products/10-niacinamide-serum",
    title: "10% Niacinamide Serum for Oily Skin | PureForm Labs",
    meta: "Control excess sebum and fade post-acne marks in 4 weeks with 10% Niacinamide + 1% Zinc. Fragrance-free for Indian weather.",
    h1: "10% Niacinamide Serum for Oily Skin",
    body: "",
    tech: { lcp: true, inp: true, cls: true, schema: true, canonical: true, eeat: true }
  });
  assert.equal(emptyBody.subScores.geo, 0);
  assert.equal(emptyBody.total, 75);

  const full = E.scorePageAudit({
    kw: "10% niacinamide serum",
    slug: "/products/10-niacinamide-serum",
    title: "10% Niacinamide Serum for Oily Skin | PureForm Labs",
    meta: "Control excess sebum and fade post-acne marks in 4 weeks with 10% Niacinamide + 1% Zinc. Fragrance-free for Indian weather.",
    h1: "10% Niacinamide Serum for Oily Skin",
    body: "10% Niacinamide Serum reduces oil in 14 days across 120 Indian test users.\n\n## Comparison\n| Active | Benefit |\n- Apply 2 drops.",
    tech: { lcp: true, inp: true, cls: true, schema: true, canonical: true, eeat: true }
  });
  assert.equal(full.total, 100);
});

test("estimateAioTraffic handles zero searches and clamps position 1..10", () => {
  const curve = [{ pos: 1, noAio: 22.6, withAio: 3.6 }, { pos: 10, noAio: 0.7, withAio: 0.3 }];
  const zero = E.estimateAioTraffic(curve, 0, 1);
  assert.equal(zero.clicksNoAio, 0);
  assert.equal(zero.clicksWithAio, 0);

  const clamped = E.estimateAioTraffic(curve, 1000, 99);
  assert.equal(clamped.pos, 10);
  assert.equal(clamped.clicksNoAio, 7);
  assert.equal(clamped.clicksWithAio, 3);
});

test("classifyGscSource distinguishes preloaded Sample data from user-uploaded Measured CSV", () => {
  const sample = "Top queries,Clicks,Impressions,CTR,Position\nwhat is niacinamide,12,14000,0.09%,18.5";
  const uploaded = "Top queries,Clicks,Impressions,CTR,Position\nreal brand query,80,1200,6.67%,9.1";

  assert.equal(E.classifyGscSource(sample, sample, false), "Sample");
  assert.equal(E.classifyGscSource(sample, sample, true), "Sample");
  assert.equal(E.classifyGscSource("", sample, true), "Sample");
  assert.equal(E.classifyGscSource(uploaded, sample, false), "Sample");
  assert.equal(E.classifyGscSource(uploaded, sample, true), "Measured");
});

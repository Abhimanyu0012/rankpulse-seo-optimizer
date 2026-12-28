(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.RankPulseEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function splitCsvLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function cleanNum(str) {
    if (str === undefined || str === null) return NaN;
    const cleaned = String(str).replace(/[,%\s]/g, "");
    if (cleaned === "") return NaN;
    return Number(cleaned);
  }

  function parseGscCsv(rawText) {
    const text = (rawText || "").trim();
    if (!text) return { rows: [], summary: { total: 0, quickWins: 0, traps: 0, quickWinImpr: 0 }, error: "Paste or upload a GSC CSV export first." };

    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
    if (lines.length === 0) return { rows: [], summary: { total: 0, quickWins: 0, traps: 0, quickWinImpr: 0 }, error: "CSV is empty." };

    let colMap = { query: 0, pos: 1, impr: 2, clicks: 3 };
    let startIdx = 0;

    const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
    const hasHeader = firstCols.some((c) => c.includes("quer") || c.includes("keyword") || c.includes("position") || c.includes("impression"));
    if (hasHeader) {
      startIdx = 1;
      const qIdx = firstCols.findIndex((c) => c.includes("quer") || c.includes("keyword"));
      const pIdx = firstCols.findIndex((c) => c.includes("pos"));
      const iIdx = firstCols.findIndex((c) => c.includes("impr"));
      const cIdx = firstCols.findIndex((c) => c.includes("click"));
      if (qIdx === -1 || pIdx === -1 || iIdx === -1) {
        return { rows: [], summary: { total: 0, quickWins: 0, traps: 0, quickWinImpr: 0 }, error: "CSV header must include Query/Keyword, Position, and Impressions columns." };
      }
      colMap = { query: qIdx, pos: pIdx, impr: iIdx, clicks: cIdx !== -1 ? cIdx : -1 };
    }

    const rows = [];
    let quickWins = 0;
    let traps = 0;
    let quickWinImpr = 0;

    for (let i = startIdx; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i]);
      if (cols.length < 3) continue;
      const query = (cols[colMap.query] || "").trim();
      const pos = cleanNum(cols[colMap.pos]);
      const impr = cleanNum(cols[colMap.impr]);
      const clicks = colMap.clicks >= 0 ? (cleanNum(cols[colMap.clicks]) || 0) : 0;
      if (!query || /^\d+(\.\d+)?$/.test(query) || !Number.isFinite(pos) || !Number.isFinite(impr) || pos <= 0) continue;

      const isTrap = /^(what|who|when|where) is\b/i.test(query);
      const isQuickWin = pos >= 7.5 && pos <= 20 && !isTrap;
      if (isTrap) traps++;
      if (isQuickWin) {
        quickWins++;
        quickWinImpr += impr;
      }
      rows.push({ query, pos, impr, clicks, isQuickWin, isTrap });
    }

    if (rows.length === 0) {
      return { rows: [], summary: { total: 0, quickWins: 0, traps: 0, quickWinImpr: 0 }, error: "No valid GSC rows parsed. Expected Query, Position, Impressions, Clicks." };
    }

    return {
      rows: rows.sort((a, b) => (b.isQuickWin - a.isQuickWin) || (b.impr - a.impr)),
      summary: { total: rows.length, quickWins, traps, quickWinImpr },
      error: null
    };
  }

  function generateKeywordMatrix(verticalData, seedInput, clusterFilter = "all", intentFilter = "all") {
    if (!verticalData) return { all: [], visible: [], winningCount: 0, trapCount: 0, usedDefaultSeed: false };
    const cleaned = (seedInput || "").trim().toLowerCase();
    const usedDefaultSeed = cleaned === "";
    const seed = usedDefaultSeed ? verticalData.defaultSeed : cleaned;

    const winning = (verticalData.winningModifiers || []).map((m) => ({
      keyword: m.pattern.replace(/\{seed\}/g, seed),
      type: "winning",
      intent: m.intent,
      kd: m.kd,
      aioRisk: m.aioRisk,
      ice: Math.round((m.impact * m.conf * m.ease) / 10),
      page: m.page,
      why: m.why
    }));

    const traps = (verticalData.trapModifiers || []).map((m) => ({
      keyword: m.pattern.replace(/\{seed\}/g, seed),
      type: "trap",
      intent: m.intent,
      kd: m.kd,
      aioRisk: m.aioRisk,
      ice: 8,
      page: m.page,
      why: m.why
    }));

    const all = [...winning, ...traps].sort((a, b) => b.ice - a.ice);
    const visible = all.filter((k) => {
      if (clusterFilter !== "all" && k.type !== clusterFilter) return false;
      if (intentFilter !== "all" && !k.intent.toLowerCase().includes(intentFilter.toLowerCase())) return false;
      return true;
    });

    return { all, visible, winningCount: winning.length, trapCount: traps.length, seed, usedDefaultSeed };
  }

  function tokenMatchRatio(text, kw) {
    const tokens = (kw || "").toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    if (tokens.length === 0) return 0;
    const hay = (text || "").toLowerCase();
    const hits = tokens.filter((t) => hay.includes(t)).length;
    return hits / tokens.length;
  }

  function scorePageAudit(input = {}) {
    const kw = (input.kw || "").trim().toLowerCase();
    const slug = (input.slug || "").trim().toLowerCase();
    const title = (input.title || "").trim();
    const meta = (input.meta || "").trim();
    const h1 = (input.h1 || "").trim();
    const body = (input.body || "").trim();
    const tech = input.tech || {};

    const findings = [];
    let onPage = 0;
    let geo = 0;
    let technical = 0;

    // 1. Title (15 pts)
    const titleMatch = tokenMatchRatio(title, kw);
    if (title.length >= 35 && title.length <= 65 && titleMatch >= 0.6) {
      onPage += 15;
      findings.push({ sev: "sev-ok", title: "Title Tag Optimal (15/15)", body: `Length (${title.length} chars) fits mobile/desktop SERPs and covers primary keyword.` });
    } else {
      const pts = titleMatch >= 0.5 ? 7 : 0;
      onPage += pts;
      findings.push({ sev: "sev-warn", title: `Title Tag Needs Tuning (${pts}/15)`, body: `Target 35–65 chars (currently ${title.length}) and include core keyword terms.` });
    }

    // 2. Meta Description (10 pts)
    if (meta.length >= 110 && meta.length <= 160) {
      onPage += 10;
      findings.push({ sev: "sev-ok", title: "Meta Description Strong (10/10)", body: `Length (${meta.length} chars) supports CTR without excessive truncation.` });
    } else {
      const pts = meta.length >= 40 ? 4 : 0;
      onPage += pts;
      findings.push({ sev: "sev-warn", title: `Meta Description Off-Target (${pts}/10)`, body: `Aim for 110–160 chars (currently ${meta.length}) with a concrete proof/offer hook.` });
    }

    // 3. H1 & Clean Slug (15 pts)
    const cleanSlug = slug.length > 3 && !slug.includes("?") && !slug.includes("_");
    const h1Match = tokenMatchRatio(h1, kw) >= 0.5;
    if (cleanSlug && h1Match) {
      onPage += 15;
      findings.push({ sev: "sev-ok", title: "H1 & Clean Slug Aligned (15/15)", body: "Hyphenated URL without query/filter parameters and H1 matches search intent." });
    } else {
      const pts = (cleanSlug || h1Match) ? 6 : 0;
      onPage += pts;
      findings.push({ sev: "sev-critical", title: `URL Slug or H1 Mismatch (${pts}/15)`, body: "Use clean hyphenated slugs (avoid ?sort= parameters) and align H1 with primary keyword." });
    }

    // 4. GEO / AI Overview Structure (25 pts) — 0 pts if empty body
    const isWhatIsTrap = /^(what|who) is\b/i.test(kw);
    if (!body) {
      findings.push({ sev: "sev-critical", title: "Missing Page Copy (0/25 GEO)", body: "Add page copy with a direct answer lead, ## H2 sections, and a comparison table or bullets." });
    } else {
      const hasTableOrBullets = body.includes("|") || /^-\s/m.test(body);
      const hasSubheads = /^##\s/m.test(body);
      const firstLineLen = (body.split("\n")[0] || "").trim().length;
      if (hasTableOrBullets && hasSubheads && firstLineLen >= 50 && !isWhatIsTrap) {
        geo += 25;
        findings.push({ sev: "sev-ok", title: "GEO / AI Overview Structure Ready (25/25)", body: "Direct lead answer, ## H2 hierarchy, and scannable tables/bullets ready for AI citations." });
      } else {
        geo += isWhatIsTrap ? 5 : 10;
        findings.push({
          sev: isWhatIsTrap ? "sev-critical" : "sev-warn",
          title: isWhatIsTrap ? "Zero-Click Intent Risk Detected (5/25)" : "Weak GEO / Scannable Structure (10/25)",
          body: isWhatIsTrap
            ? "Keyword starts with 'what/who is' — high 2026 zero-click AI Overview risk. Pivot to commercial/comparison intent."
            : "Add ## H2 sections, a comparison table (| col |), bullet points, and a 50+ char direct answer in paragraph 1."
        });
      }
    }

    // 5. Technical + CWV + E-E-A-T (35 pts)
    const techKeys = ["lcp", "inp", "cls", "schema", "canonical", "eeat"];
    const passedTech = techKeys.filter((k) => Boolean(tech[k])).length;
    technical = Math.round((passedTech / techKeys.length) * 35);
    if (passedTech === techKeys.length) {
      findings.push({ sev: "sev-ok", title: "CWV, Schema & E-E-A-T Passed (35/35)", body: "LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, valid Schema, canonical, and author proof verified." });
    } else {
      findings.push({ sev: "sev-critical", title: `Technical / E-E-A-T Gaps (${passedTech}/${techKeys.length} passed)`, body: "Ensure mobile LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, valid Schema, canonicals, and author/lab proof." });
    }

    const total = onPage + geo + technical;
    const verdict = total >= 80
      ? "Strong 2026 SEO & GEO Readiness — Ready to publish & track in GSC."
      : total >= 55
      ? "Moderate Readiness — Fix highlighted GEO/metadata items before launch."
      : "High Risk — Fix critical intent, slug, and CWV gaps.";

    return { total, subScores: { onPage, geo, technical }, findings, verdict };
  }

  function estimateAioTraffic(ctrCurve, monthlySearches, position) {
    const vol = Math.max(0, Number(monthlySearches) || 0);
    const pos = Math.min(10, Math.max(1, parseInt(position || "1", 10) || 1));
    const row = (ctrCurve || []).find((r) => r.pos === pos) || { pos, noAio: 22.6, withAio: 3.6 };
    const clicksNoAio = Math.round(vol * (row.noAio / 100));
    const clicksWithAio = Math.round(vol * (row.withAio / 100));
    const compressionPct = row.noAio > 0 ? Math.round(((row.noAio - row.withAio) / row.noAio) * 100) : 0;
    return { pos, ctrNoAio: row.noAio, ctrWithAio: row.withAio, clicksNoAio, clicksWithAio, compressionPct };
  }

  function classifyGscSource(rawText, sampleText, fromUpload = false) {
    const raw = (rawText || "").trim();
    const sample = (sampleText || "").trim();
    if (!raw || raw === sample) return "Sample";
    return fromUpload ? "Measured" : "Sample";
  }

  return {
    splitCsvLine,
    parseGscCsv,
    classifyGscSource,
    generateKeywordMatrix,
    scorePageAudit,
    estimateAioTraffic
  };
});

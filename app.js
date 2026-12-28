(() => {
  const $ = (id) => document.getElementById(id);
  const E = window.RankPulseEngine;
  const AUDITS_KEY = "rankpulse_audit_history_v1";

  let activeKeywords = [];
  let activeBrandId = "minimalist";
  let lastGscSummary = { total: 0, quickWins: 0, traps: 0, quickWinImpr: 0 };
  const SAMPLE_GSC_TEXT = ($("gscInput")?.value || "").trim();
  let gscFromUpload = false;
  let gscSourceLabel = "Sample";

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function renderKeywordOpportunityChart(allKeywords) {
    const top = allKeywords.slice(0, 7);
    $("kwOpportunityChart").innerHTML = `
      <svg viewBox="0 0 460 225" role="img" aria-label="Keyword Opportunity ICE vs Keyword Difficulty chart">
        ${top.map((k, idx) => {
          const y = 20 + idx * 29;
          const isTrap = k.type === "trap";
          const color = isTrap ? "#B91C1C" : "#18181B";
          const label = k.keyword.length > 24 ? k.keyword.slice(0, 23) + "…" : k.keyword;
          const barW = Math.max(6, Math.min(100, k.ice)) * 1.45;
          return `
            <text x="4" y="${y + 4}" fill="currentColor" font-size="11">${label}</text>
            <rect x="165" y="${y - 7}" width="145" height="13" rx="4" fill="rgba(148,163,184,0.14)" />
            <rect x="165" y="${y - 7}" width="${barW}" height="13" rx="4" fill="${color}" />
            <text x="318" y="${y + 4}" fill="${color}" font-size="11" font-family="JetBrains Mono, monospace">${isTrap ? "TRAP" : "ICE " + k.ice} · KD ${k.kd}</text>
          `;
        }).join("")}
      </svg>
    `;
  }

  function generateKeywords() {
    const vKey = $("kwVertical").value;
    const v = window.RANKPULSE_DATA.verticals[vKey];
    const res = E.generateKeywordMatrix(v, $("kwSeed").value, $("kwFilter").value, $("kwIntentFilter").value);
    activeKeywords = res.all;

    $("seedHint").style.display = res.usedDefaultSeed ? "block" : "none";
    $("seedHint").textContent = `Empty seed — showing default vertical seed "${res.seed}".`;
    $("kwCountLabel").textContent = `${res.visible.length} shown (${res.winningCount} winning, ${res.trapCount} traps)`;

    $("kwTableBody").innerHTML = res.visible.length === 0
      ? `<tr><td colspan="6" class="muted">No keywords match this Cluster + Intent filter combination.</td></tr>`
      : res.visible.map((k) => {
          const isTrap = k.type === "trap";
          const kdCls = k.kd <= 35 ? "tag-green" : k.kd <= 55 ? "tag-amber" : "tag-rose";
          const aioCls = k.aioRisk.includes("Critical") || k.aioRisk.includes("High") ? "tag-rose" : k.aioRisk === "Medium" ? "tag-amber" : "tag-green";
          return `
            <tr class="${isTrap ? "row-trap" : ""}">
              <td><strong>${k.keyword}</strong></td>
              <td><span class="tag ${isTrap ? "tag-rose" : "tag-cyan"}">${k.intent}</span></td>
              <td><span class="tag ${kdCls}">${k.kd}</span></td>
              <td><span class="tag ${aioCls}">${k.aioRisk}</span></td>
              <td><strong>${isTrap ? "SKIP" : k.ice}</strong></td>
              <td><div><strong>${k.page}</strong></div><div class="muted small">${k.why}</div></td>
            </tr>
          `;
        }).join("");

    renderKeywordOpportunityChart(res.all);
    renderOverviewMetrics();
  }

  function analyzeGsc() {
    const rawText = $("gscInput").value;
    gscSourceLabel = E.classifyGscSource(rawText, SAMPLE_GSC_TEXT, gscFromUpload);
    const parsed = E.parseGscCsv(rawText);
    const errEl = $("gscError");
    if (parsed.error) {
      errEl.style.display = "block";
      errEl.textContent = parsed.error;
      $("gscSummary").textContent = "";
      $("gscResults").innerHTML = "";
      lastGscSummary = { total: 0, quickWins: 0, traps: 0, quickWinImpr: 0 };
    } else {
      errEl.style.display = "none";
      lastGscSummary = parsed.summary;
      $("gscSummary").innerHTML = `Parsed <strong>${parsed.summary.total}</strong> rows (${gscSourceLabel}) · <strong class="text-green">${parsed.summary.quickWins} Quick Wins (Pos 8–20)</strong> (${parsed.summary.quickWinImpr.toLocaleString("en-IN")} impr) · <strong class="text-rose">${parsed.summary.traps} Traps</strong>`;
      $("gscResults").innerHTML = parsed.rows.map((it) => {
        if (it.isTrap) {
          return `<div class="gsc-item trap"><strong>${it.query}</strong> (Pos ${it.pos}, ${it.impr.toLocaleString()} impr) — <span class="text-rose">Zero-Click AIO Trap:</span> Low CTR expected.</div>`;
        }
        if (it.isQuickWin) {
          return `<div class="gsc-item win"><strong>${it.query}</strong> (Pos ${it.pos}, ${it.impr.toLocaleString()} impr, ${it.clicks} clicks) — <span class="text-green">Quick Win (Pos 8–20):</span> Align H1/Title + add FAQ schema &amp; internal links.</div>`;
        }
        return `<div class="gsc-item"><strong>${it.query}</strong> (Pos ${it.pos}, ${it.impr.toLocaleString()} impr, ${it.clicks} clicks) — Monitor / protect rank.</div>`;
      }).join("");
    }
    $("stripGscWins").textContent = lastGscSummary.quickWins;
    [$("stripGscSourceTag"), $("gscCardSourceTag")].forEach((tag) => {
      if (!tag) return;
      tag.textContent = gscSourceLabel;
      tag.className = "tag " + (gscSourceLabel === "Measured" ? "tag-green" : "tag-amber");
    });
    renderOverviewMetrics();
  }

  function renderBrandPills() {
    $("brandPills").innerHTML = window.RANKPULSE_DATA.brands.map((b) => `
      <button type="button" class="brand-pill ${b.id === activeBrandId ? "active" : ""}" data-brand="${b.id}">
        ${b.name} <span class="muted small">(${b.category})</span>
      </button>
    `).join("");
    document.querySelectorAll(".brand-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBrandId = btn.dataset.brand;
        renderBrandPills();
        renderBrandDetail();
      });
    });
  }

  function renderBrandDetail() {
    const b = window.RANKPULSE_DATA.brands.find((x) => x.id === activeBrandId);
    if (!b) return;
    $("brandDetailCard").innerHTML = `
      <div class="card-head-row">
        <div>
          <h2 class="card-title mb-4">${b.name} — ${b.pillar}</h2>
          <p class="muted small">${b.summary}</p>
        </div>
        <span class="tag tag-cyan">${b.category}</span>
      </div>
      <div class="brand-cols">
        <div>
          <strong class="text-green">What Works (Winning Strategy)</strong>
          <ul class="list-clean">${b.works.map((w) => `<li>${w}</li>`).join("")}</ul>
          <div class="mt-12"><span class="m-label">Winning Keywords:</span><div class="kw-chips">${b.winningKeywords.map((k) => `<span class="kw-chip text-green">${k}</span>`).join("")}</div></div>
        </div>
        <div>
          <strong class="text-rose">What Fails (Traps Avoided)</strong>
          <ul class="list-clean">${b.fails.map((f) => `<li>${f}</li>`).join("")}</ul>
          <div class="mt-12"><span class="m-label">Avoided Keywords:</span><div class="kw-chips">${b.avoidKeywords.map((k) => `<span class="kw-chip text-rose">${k}</span>`).join("")}</div></div>
        </div>
      </div>
    `;
  }

  function runOptimizer() {
    const kw = $("optKw").value;
    const brand = ($("optBrand").value || "Brand").trim();
    const slug = ($("optSlug").value || "").trim().toLowerCase();
    const title = ($("optTitle").value || "").trim();
    const meta = ($("optMeta").value || "").trim();

    $("titleCharCount").textContent = title.length;
    $("metaCharCount").textContent = meta.length;

    const domainSlug = brand.toLowerCase().replace(/[^a-z0-9]/g, "") + ".in";
    $("serpUrlPreview").textContent = `https://${domainSlug}${slug.startsWith("/") ? slug : "/" + slug}`;
    $("serpTitlePreview").textContent = title || "Untitled Page";
    $("serpDescPreview").textContent = meta || "No meta description provided.";

    const res = E.scorePageAudit({
      kw,
      slug,
      title,
      meta,
      h1: $("optH1").value,
      body: $("optBody").value,
      tech: {
        lcp: $("chkLcp").checked,
        inp: $("chkInp").checked,
        cls: $("chkCls").checked,
        schema: $("chkSchema").checked,
        canonical: $("chkCanonical").checked,
        eeat: $("chkEeat").checked
      }
    });

    const ring = $("optScoreRing");
    ring.textContent = res.total;
    ring.className = "score-ring" + (res.total >= 80 ? "" : res.total >= 55 ? " warn" : " bad");
    $("stripPageScore").textContent = `${res.total}/100`;
    $("ovAuditBadge").textContent = `${res.total}/100`;
    $("optVerdict").textContent = res.verdict;

    $("optFindings").innerHTML = res.findings.map((c) => `
      <div class="diag-item ${c.sev}"><div class="diag-title">${c.title}</div><div class="diag-body">${c.body}</div></div>
    `).join("");

    $("geoBreakdownChart").innerHTML = `
      <svg viewBox="0 0 420 120" role="img" aria-label="On-Page, GEO, and Technical SEO score breakdown">
        <text x="4" y="26" fill="currentColor" font-size="12" font-weight="600">On-Page Basics</text>
        <rect x="140" y="14" width="200" height="16" rx="4" fill="rgba(148,163,184,0.16)" />
        <rect x="140" y="14" width="${(res.subScores.onPage / 40) * 200}" height="16" rx="4" fill="#18181B" />
        <text x="348" y="26" fill="#18181B" font-size="12" font-family="Inter, sans-serif" font-weight="600">${res.subScores.onPage}/40</text>

        <text x="4" y="62" fill="currentColor" font-size="12" font-weight="600">GEO / AI Citation</text>
        <rect x="140" y="50" width="200" height="16" rx="4" fill="rgba(148,163,184,0.16)" />
        <rect x="140" y="50" width="${(res.subScores.geo / 25) * 200}" height="16" rx="4" fill="#52525B" />
        <text x="348" y="62" fill="#52525B" font-size="12" font-family="Inter, sans-serif" font-weight="600">${res.subScores.geo}/25</text>

        <text x="4" y="98" fill="currentColor" font-size="12" font-weight="600">CWV &amp; E-E-A-T</text>
        <rect x="140" y="86" width="200" height="16" rx="4" fill="rgba(148,163,184,0.16)" />
        <rect x="140" y="86" width="${(res.subScores.technical / 35) * 200}" height="16" rx="4" fill="#71717A" />
        <text x="348" y="98" fill="#71717A" font-size="12" font-family="Inter, sans-serif" font-weight="600">${res.subScores.technical}/35</text>
      </svg>
    `;

    renderOverviewMetrics(res);
    return res;
  }

  function renderOverviewMetrics(auditRes) {
    const scoreText = auditRes ? `${auditRes.total}/100` : $("stripPageScore").textContent;
    const winning = activeKeywords.filter((k) => k.type === "winning");
    const avgIce = winning.length ? Math.round(winning.reduce((s, k) => s + k.ice, 0) / winning.length) : 0;

    $("overviewMetrics").innerHTML = `
      <div class="metric-box highlight-cyan"><span class="m-label">Winning Keywords</span><span class="m-val">${winning.length}</span><span class="m-sub">Avg ICE: ${avgIce} (Estimate)</span></div>
      <div class="metric-box"><span class="m-label">GSC Pos 8–20 Quick Wins</span><span class="m-val text-green">${lastGscSummary.quickWins}</span><span class="m-sub">${lastGscSummary.quickWinImpr.toLocaleString("en-IN")} impr (${gscSourceLabel})</span></div>
      <div class="metric-box"><span class="m-label">Page Audit Score</span><span class="m-val">${scoreText}</span><span class="m-sub">On-Page + GEO + CWV (Calculated)</span></div>
      <div class="metric-box"><span class="m-label">Saved Audit Snapshots</span><span class="m-val">${getAuditHistory().length}</span><span class="m-sub">Stored locally</span></div>
    `;
  }

  // Historical Audit Comparison
  function getAuditHistory() {
    try { return JSON.parse(localStorage.getItem(AUDITS_KEY) || "[]"); } catch { return []; }
  }
  function setAuditHistory(arr) {
    try { localStorage.setItem(AUDITS_KEY, JSON.stringify(arr)); } catch { showToast("Storage full"); }
  }

  function renderAuditHistory() {
    const arr = getAuditHistory();
    if (arr.length === 0) {
      $("auditHistoryList").innerHTML = `<p class="muted small">Save a baseline audit, edit your draft/CWV checks, and save again to compare score deltas.</p>`;
      return;
    }
    $("auditHistoryList").innerHTML = arr.map((a, idx) => {
      const prev = arr[idx + 1];
      const delta = prev ? a.total - prev.total : null;
      const deltaTag = delta === null ? "" : delta >= 0
        ? `<span class="tag tag-green">+${delta} pts</span>`
        : `<span class="tag tag-rose">${delta} pts</span>`;
      return `
        <div class="saved-item">
          <div>
            <strong>${a.kw || "Untitled"}</strong> ${deltaTag}
            <div class="muted small">${a.date} · Score ${a.total}/100 (On-Page ${a.onPage}/40 · GEO ${a.geo}/25 · Tech ${a.technical}/35)</div>
          </div>
          <button type="button" class="btn btn-secondary btn-xs" data-del-audit="${idx}">Delete</button>
        </div>
      `;
    }).join("");

    document.querySelectorAll("[data-del-audit]").forEach((b) => {
      b.addEventListener("click", () => {
        const list = getAuditHistory();
        list.splice(+b.dataset.delAudit, 1);
        setAuditHistory(list);
        renderAuditHistory();
        renderOverviewMetrics();
      });
    });
  }

  function saveCurrentAudit() {
    const res = runOptimizer();
    const arr = getAuditHistory();
    arr.unshift({
      kw: ($("optKw").value || "Page Audit").trim(),
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      total: res.total,
      onPage: res.subScores.onPage,
      geo: res.subScores.geo,
      technical: res.subScores.technical
    });
    setAuditHistory(arr.slice(0, 10));
    renderAuditHistory();
    renderOverviewMetrics(res);
    showToast("Saved audit snapshot (" + res.total + "/100)");
  }

  function renderCtrAndUpdates() {
    const est = E.estimateAioTraffic(window.RANKPULSE_DATA.ctrCurve, $("ctrVol").value, $("ctrPos").value);
    $("estClicksNoAio").textContent = est.clicksNoAio.toLocaleString("en-IN");
    $("estCtrNoAio").textContent = `CTR: ${est.ctrNoAio}% (Traditional SERP)`;
    $("estClicksWithAio").textContent = est.clicksWithAio.toLocaleString("en-IN");
    $("estCtrWithAio").textContent = `CTR: ${est.ctrWithAio}% (-${est.compressionPct}% compression)`;

    $("ctrBars").innerHTML = window.RANKPULSE_DATA.ctrCurve.map((r) => `
      <div class="ctr-row">
        <span>#${r.pos}</span>
        <div class="ctr-track">
          <div class="ctr-fill-no" style="width:${(r.noAio / 25) * 100}%"></div>
          <div class="ctr-fill-aio" style="width:${(r.withAio / 25) * 100}%"></div>
        </div>
        <span class="muted">${r.noAio}% → <strong class="text-rose">${r.withAio}%</strong></span>
      </div>
    `).join("");

    $("updateTimeline").innerHTML = window.RANKPULSE_DATA.updates2026.map((u) => {
      const cls = u.type === "core" ? "tag-cyan" : u.type === "spam" ? "tag-rose" : "tag-amber";
      return `
        <div class="tl-item">
          <div class="tl-head"><strong>${u.name}</strong><span class="tl-date">${u.date} <span class="tag ${cls}">${u.type.toUpperCase()}</span></span></div>
          <div class="tl-note">${u.note}</div>
        </div>
      `;
    }).join("");
  }

  // Navigation & Theme
  const titles = {
    overview: "SEO Overview",
    finder: "Keyword Finder & GSC",
    brands: "Brand Playbooks (Works vs. Fails)",
    optimizer: "On-Page & GEO Audit",
    "serp-radar": "2026 CTR Curve & Update Radar"
  };

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      $("tab-" + btn.dataset.tab).classList.add("active");
      $("viewTitle").textContent = titles[btn.dataset.tab] || "RankPulse";
      $("sidebar").classList.remove("open");
    });
  });

  $("btnOpenDrawer").addEventListener("click", () => $("sidebar").classList.add("open"));
  $("btnCloseDrawer").addEventListener("click", () => $("sidebar").classList.remove("open"));

  const syncTheme = () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    $("btnThemeToggle").textContent = isLight ? "Theme: Light" : "Theme: Dark";
  };
  syncTheme();
  $("btnThemeToggle").addEventListener("click", () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      document.documentElement.removeAttribute("data-theme");
      try { localStorage.setItem("rankpulse_theme", "dark"); } catch {}
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      try { localStorage.setItem("rankpulse_theme", "light"); } catch {}
    }
    syncTheme();
  });

  // Wire Inputs & Actions
  $("kwVertical").addEventListener("change", () => {
    $("kwSeed").value = window.RANKPULSE_DATA.verticals[$("kwVertical").value].defaultSeed;
    generateKeywords();
  });
  $("kwFilter").addEventListener("change", generateKeywords);
  $("kwIntentFilter").addEventListener("change", generateKeywords);
  $("btnGenKw").addEventListener("click", generateKeywords);
  $("btnMineGsc").addEventListener("click", analyzeGsc);

  $("gscFile").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      gscFromUpload = true;
      $("gscInput").value = String(reader.result || "");
      analyzeGsc();
      showToast("Loaded GSC CSV: " + file.name);
    };
    reader.readAsText(file);
  });

  ["optKw", "optBrand", "optSlug", "optTitle", "optMeta", "optH1", "optBody"].forEach((id) => $(id).addEventListener("input", runOptimizer));
  ["chkLcp", "chkInp", "chkCls", "chkSchema", "chkCanonical", "chkEeat"].forEach((id) => $(id).addEventListener("change", runOptimizer));

  $("btnLoadGoodDraft").addEventListener("click", () => {
    $("optKw").value = "10% niacinamide serum for oily skin";
    $("optBrand").value = "PureForm Labs";
    $("optSlug").value = "/products/10-niacinamide-serum-oily-skin";
    $("optTitle").value = "10% Niacinamide Serum for Oily Skin | Dermatologist Tested — PureForm";
    $("optMeta").value = "Control excess sebum and fade post-acne marks in 4 weeks with 10% Niacinamide + 1% Zinc. Fragrance-free, lab-tested for humid Indian weather.";
    $("optH1").value = "10% Niacinamide + Zinc Serum for Oily & Acne-Prone Skin";
    $("optBody").value = `10% Niacinamide Serum for Oily Skin reduces excess oil within 14 days without clogging pores. Clinical patch testing on 120 Indian volunteers in humid conditions showed a 34% drop in midday shine.\n\n## Key Formulation Comparison\n| Active | Target Concern | Best Skin Type |\n| 10% Niacinamide | Sebum & Open Pores | Oily & Combination |\n| 2% Salicylic Acid | Active Blackheads | Acne-Prone |\n\n## How to Use & FAQ\n- Apply 2-3 drops on damp skin before sunscreen.\n- Reviewed by Dr. Ananya Rao, Cosmetic Chemist (Updated Dec 2026).`;
    ["chkLcp", "chkInp", "chkCls", "chkSchema", "chkCanonical", "chkEeat"].forEach((id) => ($(id).checked = true));
    runOptimizer();
    showToast("Loaded optimized 2026 D2C draft");
  });

  $("btnLoadWeakDraft").addEventListener("click", () => {
    $("optKw").value = "what is niacinamide";
    $("optBrand").value = "GlowShop";
    $("optSlug").value = "/collections/all?sort=price_asc&filter=serum_123";
    $("optTitle").value = "Home - GlowShop Best Products Online Buy Now Cheap Best Skincare In India Today";
    $("optMeta").value = "Buy skincare online.";
    $("optH1").value = "Welcome to GlowShop";
    $("optBody").value = "";
    ["chkLcp", "chkInp", "chkSchema", "chkEeat"].forEach((id) => ($(id).checked = false));
    runOptimizer();
    showToast("Loaded weak draft with SEO/GEO traps");
  });

  $("btnSaveAudit").addEventListener("click", saveCurrentAudit);
  $("btnSaveAuditInline").addEventListener("click", saveCurrentAudit);
  $("ctrVol").addEventListener("input", renderCtrAndUpdates);
  $("ctrPos").addEventListener("input", renderCtrAndUpdates);

  $("btnExportCsv").addEventListener("click", () => {
    const headers = ["Keyword", "Status", "Intent", "Est_KD", "AIO_Risk", "ICE_Score", "Target_Page", "Source_Type"];
    const rows = activeKeywords.map((k) => [
      `"${k.keyword}"`, k.type.toUpperCase(), `"${k.intent}"`, k.kd, `"${k.aioRisk}"`, k.type === "trap" ? 0 : k.ice, `"${k.page}"`, "Directional_Estimate"
    ].join(","));
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rankpulse-keyword-matrix.csv";
    a.click();
    showToast("Exported rankpulse-keyword-matrix.csv");
  });

  $("btnPrintReport").addEventListener("click", () => window.print());

  // Init
  generateKeywords();
  analyzeGsc();
  renderBrandPills();
  renderBrandDetail();
  runOptimizer();
  renderAuditHistory();
  renderCtrAndUpdates();
})();

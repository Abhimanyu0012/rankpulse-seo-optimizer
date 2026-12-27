(() => {
  const $ = (id) => document.getElementById(id);
  let activeKeywords = [];
  let activeBrandId = "minimalist";

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // --- TAB 1: KEYWORD FINDER ---
  function generateKeywords() {
    const vKey = $("kwVertical").value;
    const v = window.RANKPULSE_DATA.verticals[vKey];
    const seed = ($("kwSeed").value || v.defaultSeed).trim().toLowerCase();
    const filter = $("kwFilter").value;

    const winning = v.winningModifiers.map((m) => {
      const kw = m.pattern.replace(/\{seed\}/g, seed);
      const ice = Math.round(((m.impact * m.conf * m.ease) / 10));
      return {
        keyword: kw,
        type: "winning",
        intent: m.intent,
        kd: m.kd,
        aioRisk: m.aioRisk,
        ice,
        page: m.page,
        why: m.why
      };
    });

    const traps = v.trapModifiers.map((m) => ({
      keyword: m.pattern.replace(/\{seed\}/g, seed),
      type: "trap",
      intent: m.intent,
      kd: m.kd,
      aioRisk: m.aioRisk,
      ice: 8,
      page: m.page,
      why: m.why
    }));

    activeKeywords = [...winning, ...traps].sort((a, b) => b.ice - a.ice);

    const visible = activeKeywords.filter((k) => filter === "all" || k.type === filter);
    $("kwCountLabel").textContent = `${visible.length} keywords (${winning.length} winning, ${traps.length} traps)`;

    $("kwTableBody").innerHTML = visible.map((k) => {
      const isTrap = k.type === "trap";
      const kdCls = k.kd <= 35 ? "tag-green" : k.kd <= 55 ? "tag-amber" : "tag-rose";
      const aioCls = k.aioRisk.includes("Critical") || k.aioRisk.includes("High") ? "tag-rose" : k.aioRisk === "Medium" ? "tag-amber" : "tag-green";
      return `
        <tr class="${isTrap ? "row-trap" : ""}">
          <td><strong>${k.keyword}</strong></td>
          <td><span class="tag ${isTrap ? "tag-rose" : "tag-blue"}">${k.intent}</span></td>
          <td><span class="tag ${kdCls}">${k.kd}</span></td>
          <td><span class="tag ${aioCls}">${k.aioRisk}</span></td>
          <td><strong>${isTrap ? "SKIP" : k.ice}</strong></td>
          <td>
            <div><strong>${k.page}</strong></div>
            <div class="muted small">${k.why}</div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function analyzeGsc() {
    const raw = $("gscInput").value.trim();
    if (!raw) return;
    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    const items = [];

    lines.forEach((line) => {
      const parts = line.split(",");
      if (parts.length < 4) return;
      const query = parts[0].trim();
      const pos = parseFloat(parts[1]);
      const impr = parseInt(parts[2], 10);
      const clicks = parseInt(parts[3], 10);
      if (isNaN(pos) || isNaN(impr)) return;

      const isQuickWin = pos >= 7.5 && pos <= 20 && !/^what is /i.test(query);
      const isTrap = /^what is /i.test(query) || /^who is /i.test(query);
      items.push({ query, pos, impr, clicks, isQuickWin, isTrap });
    });

    $("gscResults").innerHTML = items.map((it) => {
      if (it.isTrap) {
        return `<div class="gsc-item trap"><strong>${it.query}</strong> (Pos ${it.pos}, ${it.impr.toLocaleString()} impr) — <span class="text-rose">Zero-Click AIO Trap:</span> Low CTR expected; deprioritize unless building internal links.</div>`;
      }
      if (it.isQuickWin) {
        return `<div class="gsc-item win"><strong>${it.query}</strong> (Pos ${it.pos}, ${it.impr.toLocaleString()} impr, ${it.clicks} clicks) — <span class="text-green">Quick Win (Pos 8–20):</span> Upgrade H1/Title match, add FAQ schema &amp; 3 internal links to push Top 3.</div>`;
      }
      return `<div class="gsc-item"><strong>${it.query}</strong> (Pos ${it.pos}, ${it.impr.toLocaleString()} impr, ${it.clicks} clicks) — Monitor / protect current rank.</div>`;
    }).join("");
  }

  // --- TAB 2: BRAND PLAYBOOKS ---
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
        <span class="tag tag-blue">${b.category}</span>
      </div>
      <div class="brand-cols">
        <div>
          <strong class="text-green">What Works (Winning Strategy)</strong>
          <ul class="list-clean">${b.works.map((w) => `<li>${w}</li>`).join("")}</ul>
          <div class="mt-12">
            <span class="m-label">Winning Keyword Examples:</span>
            <div class="kw-chips">${b.winningKeywords.map((k) => `<span class="kw-chip text-green">${k}</span>`).join("")}</div>
          </div>
        </div>
        <div>
          <strong class="text-rose">What Fails (Traps Avoided)</strong>
          <ul class="list-clean">${b.fails.map((f) => `<li>${f}</li>`).join("")}</ul>
          <div class="mt-12">
            <span class="m-label">Dead / Avoided Keywords:</span>
            <div class="kw-chips">${b.avoidKeywords.map((k) => `<span class="kw-chip text-rose">${k}</span>`).join("")}</div>
          </div>
        </div>
      </div>
    `;
  }

  // --- TAB 3: ON-PAGE & GEO OPTIMIZER ---
  function runOptimizer() {
    const kw = ($("optKw").value || "").trim().toLowerCase();
    const brand = ($("optBrand").value || "Brand").trim();
    const slug = ($("optSlug").value || "").trim().toLowerCase();
    const title = ($("optTitle").value || "").trim();
    const meta = ($("optMeta").value || "").trim();
    const h1 = ($("optH1").value || "").trim();
    const body = ($("optBody").value || "").trim();

    $("titleCharCount").textContent = title.length;
    $("metaCharCount").textContent = meta.length;

    const domainSlug = brand.toLowerCase().replace(/[^a-z0-9]/g, "") + ".in";
    $("serpUrlPreview").textContent = `https://${domainSlug}${slug.startsWith("/") ? slug : "/" + slug}`;
    $("serpTitlePreview").textContent = title || "Untitled Page";
    $("serpDescPreview").textContent = meta || "No meta description provided.";

    const checks = [];
    let score = 0;

    // 1. Title check (15 pts)
    const titleHasKw = kw && title.toLowerCase().includes(kw.split(" ").slice(0, 2).join(" "));
    if (title.length >= 35 && title.length <= 65 && titleHasKw) {
      score += 15;
      checks.push({ sev: "sev-ok", title: "Title Tag Optimal (15/15)", body: `Length (${title.length} chars) fits mobile/desktop SERPs without truncation and contains core keyword.` });
    } else {
      score += titleHasKw ? 7 : 0;
      checks.push({ sev: "sev-warn", title: "Title Tag Needs Tuning", body: `Target 35–65 chars (currently ${title.length}) and front-load the primary keyword.` });
    }

    // 2. Meta Description (10 pts)
    if (meta.length >= 110 && meta.length <= 160) {
      score += 10;
      checks.push({ sev: "sev-ok", title: "Meta Description Strong (10/10)", body: `Length (${meta.length} chars) supports CTR without excessive truncation.` });
    } else {
      score += 4;
      checks.push({ sev: "sev-warn", title: "Meta Description Length Off-Target", body: `Keep between 110–160 chars (currently ${meta.length}) with a clear benefit/proof hook.` });
    }

    // 3. H1 & Clean URL Slug (15 pts)
    const cleanSlug = slug.length > 3 && !slug.includes("?") && !slug.includes("_");
    const h1Matches = kw && h1.toLowerCase().includes(kw.split(" ")[0]);
    if (cleanSlug && h1Matches) {
      score += 15;
      checks.push({ sev: "sev-ok", title: "H1 & Clean Slug Aligned (15/15)", body: "Hyphenated URL slug without parameters and H1 matches search intent." });
    } else {
      score += 6;
      checks.push({ sev: "sev-critical", title: "URL Slug or H1 Mismatch", body: "Use short hyphenated slugs (no underscores or ?sort= parameters) and align H1 with the target keyword." });
    }

    // 4. GEO / AI Overview Formatting (25 pts)
    const hasTableOrBullets = body.includes("|") || /^-\s/m.test(body);
    const hasSubheads = /^##\s/m.test(body);
    const firstSentenceDirect = body.split("\n")[0]?.length >= 50;
    const isWhatIsTrap = /^what is /i.test(kw);
    if (hasTableOrBullets && hasSubheads && firstSentenceDirect && !isWhatIsTrap) {
      score += 25;
      checks.push({ sev: "sev-ok", title: "GEO / AI Overview Structure Ready (25/25)", body: "Includes direct lead answer, structured subheadings (H2), and comparison tables/bullets that AI engines cite cleanly." });
    } else {
      score += 10;
      checks.push({
        sev: isWhatIsTrap ? "sev-critical" : "sev-warn",
        title: isWhatIsTrap ? "Zero-Click Intent Risk Detected" : "Weak GEO / Scannable Structure",
        body: isWhatIsTrap
          ? "Primary keyword starts with 'what is' — high 2026 zero-click AI Overview risk. Pivot to a commercial or comparison modifier."
          : "Add clear ## H2 sections, a comparison table (| col |), bulleted takeaways, and a direct answer in paragraph 1."
      });
    }

    // 5. Technical + CWV + E-E-A-T Checkboxes (35 pts)
    const techIds = ["chkLcp", "chkInp", "chkCls", "chkSchema", "chkCanonical", "chkEeat"];
    const passedTech = techIds.filter((id) => $(id).checked).length;
    const techPts = Math.round((passedTech / techIds.length) * 35);
    score += techPts;
    if (passedTech === techIds.length) {
      checks.push({ sev: "sev-ok", title: "CWV (LCP/INP/CLS), Schema & E-E-A-T Passed (35/35)", body: "All 2026 Core Web Vitals, Product/FAQ schema, canonicals, and first-hand author proof signals checked." });
    } else {
      checks.push({ sev: "sev-critical", title: `Technical / E-E-A-T Gaps (${passedTech}/${techIds.length} passed)`, body: "Ensure mobile LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, valid Schema, and visible author/lab credentials." });
    }

    const ring = $("optScoreRing");
    ring.textContent = score;
    ring.className = "score-ring" + (score >= 80 ? "" : score >= 55 ? " warn" : " bad");
    $("stripPageScore").textContent = `${score}/100`;
    $("optVerdict").textContent = score >= 80
      ? "Strong 2026 SEO & GEO Readiness — Ready to publish & track in GSC."
      : score >= 55
      ? "Moderate Readiness — Fix highlighted GEO/metadata items before launch."
      : "High Risk — Fix critical intent, slug, and CWV gaps.";

    $("optFindings").innerHTML = checks.map((c) => `
      <div class="diag-item ${c.sev}">
        <div class="diag-title">${c.title}</div>
        <div class="diag-body">${c.body}</div>
      </div>
    `).join("");
  }

  // --- TAB 4: CTR CURVE & UPDATES ---
  function renderCtrAndUpdates() {
    const vol = +$("ctrVol").value || 0;
    const pos = Math.min(10, Math.max(1, parseInt($("ctrPos").value || "1", 10)));
    const row = window.RANKPULSE_DATA.ctrCurve.find((r) => r.pos === pos) || window.RANKPULSE_DATA.ctrCurve[0];

    $("estClicksNoAio").textContent = Math.round(vol * (row.noAio / 100)).toLocaleString("en-IN");
    $("estCtrNoAio").textContent = `CTR: ${row.noAio}% (Traditional SERP)`;
    $("estClicksWithAio").textContent = Math.round(vol * (row.withAio / 100)).toLocaleString("en-IN");
    $("estCtrWithAio").textContent = `CTR: ${row.withAio}% (-${Math.round(((row.noAio - row.withAio) / row.noAio) * 100)}% compression)`;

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
      const cls = u.type === "core" ? "tag-blue" : u.type === "spam" ? "tag-rose" : "tag-amber";
      return `
        <div class="tl-item">
          <div class="tl-head">
            <strong>${u.name}</strong>
            <span class="tl-date">${u.date} <span class="tag ${cls}">${u.type.toUpperCase()}</span></span>
          </div>
          <div class="tl-note">${u.note}</div>
        </div>
      `;
    }).join("");
  }

  // --- EVENTS ---
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      $("tab-" + btn.dataset.tab).classList.add("active");
    });
  });

  $("kwVertical").addEventListener("change", () => {
    const v = window.RANKPULSE_DATA.verticals[$("kwVertical").value];
    $("kwSeed").value = v.defaultSeed;
    generateKeywords();
  });
  $("kwFilter").addEventListener("change", generateKeywords);
  $("btnGenKw").addEventListener("click", generateKeywords);
  $("btnMineGsc").addEventListener("click", analyzeGsc);

  ["optKw", "optBrand", "optSlug", "optTitle", "optMeta", "optH1", "optBody"].forEach((id) => {
    $(id).addEventListener("input", runOptimizer);
  });
  ["chkLcp", "chkInp", "chkCls", "chkSchema", "chkCanonical", "chkEeat"].forEach((id) => {
    $(id).addEventListener("change", runOptimizer);
  });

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
    $("optBody").value = "Niacinamide is a popular ingredient used in skincare products. Buy our best serum today for glowing skin.";
    ["chkLcp", "chkInp", "chkSchema", "chkEeat"].forEach((id) => ($(id).checked = false));
    runOptimizer();
    showToast("Loaded weak draft with common SEO traps");
  });

  $("ctrVol").addEventListener("input", renderCtrAndUpdates);
  $("ctrPos").addEventListener("input", renderCtrAndUpdates);

  $("btnExportCsv").addEventListener("click", () => {
    const headers = ["Keyword", "Status", "Intent", "Est_KD", "AIO_Risk", "ICE_Score", "Target_Page"];
    const rows = activeKeywords.map((k) => [
      `"${k.keyword}"`, k.type.toUpperCase(), `"${k.intent}"`, k.kd, `"${k.aioRisk}"`, k.type === "trap" ? 0 : k.ice, `"${k.page}"`
    ].join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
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
  renderCtrAndUpdates();
})();

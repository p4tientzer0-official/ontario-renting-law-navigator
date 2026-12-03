/* =====================================================================
   CHUNK 4: MATCHER ENGINE & CLARIFICATION-FIRST GATE
   Evaluates user scenarios against Ontario RTA rules for BOTH tenants and
   small landlords. If critical context is missing (e.g., whether the user
   is a tenant or landlord, shared kitchen/bathroom, occupancy date after
   Nov 15, 2018, condo pet rules, or notice date relative to Sept 21, 2026),
   it pauses to ask targeted clarifying questions instead of guessing.
   ===================================================================== */
(function () {
  "use strict";

  window.APP_CHUNKS = window.APP_CHUNKS || {};

  let currentFilter = "ALL";
  let currentSearch = "";
  let bypassClarificationOnce = false;

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getRules() {
    return Array.isArray(window.ONTARIO_RENTING_LAWS)
      ? window.ONTARIO_RENTING_LAWS
      : [];
  }

  function detectRole(text) {
    const t = normalizeText(text);
    const landlordSignals = [
      "i am a landlord",
      "im a landlord",
      "as a landlord",
      "my tenant",
      "tenant stopped paying",
      "unpaid rent",
      "form n4",
      "form n12",
      "form a2",
      "squatter",
      "unauthorized occupant",
      "my rental property",
      "my rental unit"
    ];
    const tenantSignals = [
      "my landlord",
      "landlord told me",
      "landlord says",
      "my lease",
      "i rent",
      "im renting",
      "i am renting",
      "as a tenant",
      "my roommate"
    ];

    const hasLandlord = landlordSignals.some((s) => t.includes(s));
    const hasTenant = tenantSignals.some((s) => t.includes(s));

    if (hasLandlord && !hasTenant) return "LANDLORD";
    if (hasTenant && !hasLandlord) return "TENANT";
    return "UNKNOWN";
  }

  function detectMissingContext(rawText, matchedRules) {
    const t = normalizeText(rawText);
    const role = detectRole(rawText);
    const missing = [];
    const quickChips = [];

    if (!t || t.length < 4) {
      missing.push("Please describe what happened or what clause is in question.");
      return { needsClarification: true, missing, quickChips };
    }

    const asksRentIncrease =
      t.includes("rent increase") ||
      t.includes("raise rent") ||
      t.includes("rent hike") ||
      t.includes("guideline") ||
      t.includes("percent") ||
      t.includes("%");

    const mentionsOccupancyDate =
      t.includes("2018") ||
      t.includes("november 15") ||
      t.includes("nov 15") ||
      t.includes("new build") ||
      t.includes("first occupied");

    if (asksRentIncrease && !mentionsOccupancyDate) {
      missing.push(
        "Was the unit first occupied for residential purposes on or before November 15, 2018 (rent-controlled), or after November 15, 2018?"
      );
      quickChips.push({
        label: "Occupied on/before Nov 15, 2018 (Rent-controlled)",
        append: " The unit was first occupied on or before November 15, 2018."
      });
      quickChips.push({
        label: "Occupied after Nov 15, 2018 (Newer build)",
        append: " The unit was first occupied after November 15, 2018."
      });
    }

    const mentionsPets =
      t.includes("pet") ||
      t.includes("dog") ||
      t.includes("cat") ||
      t.includes("animal");
    const mentionsCondo =
      t.includes("condo") ||
      t.includes("condominium") ||
      t.includes("by law") ||
      t.includes("bylaw");

    if (mentionsPets && !mentionsCondo) {
      missing.push(
        "Is this a standard apartment/house or a condominium with registered condo pet restrictions?"
      );
      quickChips.push({
        label: "Standard rental / house (no condo)",
        append: " It is a standard rental unit, not a condo."
      });
      quickChips.push({
        label: "Condominium building",
        append: " It is a condominium unit."
      });
    }

    const mentionsSharedSpace =
      t.includes("share") ||
      t.includes("shared") ||
      t.includes("roommate") ||
      t.includes("kitchen") ||
      t.includes("bathroom");
    const mentionsOwnerLiving =
      t.includes("landlord lives") ||
      t.includes("owner lives") ||
      t.includes("lives with");

    if (mentionsSharedSpace && !mentionsOwnerLiving) {
      missing.push(
        "Do you share a kitchen or bathroom with the property owner or their immediate family?"
      );
      quickChips.push({
        label: "No — owner does not share kitchen/bath",
        append: " The owner does not share a kitchen or bathroom with me."
      });
      quickChips.push({
        label: "Yes — shares kitchen/bath with owner",
        append: " I share a kitchen or bathroom with the owner."
      });
    }

    const mentionsNoticeOrArrears =
      t.includes("n4") ||
      t.includes("n12") ||
      t.includes("late rent") ||
      t.includes("unpaid rent") ||
      t.includes("notice");
    const mentionsSept21 =
      t.includes("september 21") ||
      t.includes("sept 21") ||
      t.includes("after sept") ||
      t.includes("before sept");

    if (mentionsNoticeOrArrears && !mentionsSept21) {
      missing.push(
        "Was the notice served on or after September 21, 2026 (when updated LTB notice timelines took effect)?"
      );
      quickChips.push({
        label: "Served on/after Sept 21, 2026",
        append: " The notice/situation occurred on or after September 21, 2026."
      });
      quickChips.push({
        label: "Before Sept 21, 2026 / Unsure",
        append: " Notice date is before September 21, 2026 or not yet served."
      });
    }

    if (role === "UNKNOWN" && matchedRules.length <= 1) {
      missing.push(
        "Are you asking as a tenant (renter) or as a landlord (property owner)?"
      );
      quickChips.push({
        label: "I am a Tenant",
        append: " I am asking as a tenant."
      });
      quickChips.push({
        label: "I am a Landlord",
        append: " I am asking as a landlord."
      });
    }

    return {
      needsClarification: missing.length > 0,
      missing,
      quickChips
    };
  }

  function scoreRules(rawText) {
    const t = normalizeText(rawText);
    const words = new Set(t.split(" ").filter(Boolean));
    const role = detectRole(rawText);
    const rules = getRules();

    const scored = rules.map((rule) => {
      let score = 0;
      const kws = Array.isArray(rule.keywords) ? rule.keywords : [];
      kws.forEach((kw) => {
        const nkw = normalizeText(kw);
        if (!nkw) return;
        if (nkw.includes(" ")) {
          if (t.includes(nkw)) score += 4;
        } else if (words.has(nkw) || t.includes(nkw)) {
          score += 2;
        }
      });

      if (role === "LANDLORD" && rule.audience === "LANDLORD") score += 2;
      if (role === "TENANT" && rule.audience === "TENANT") score += 2;

      return { rule, score };
    });

    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.rule);
  }

  function badgeLabelForStatus(status) {
    if (status === "UNENFORCEABLE") return "Void / Unenforceable";
    if (status === "CONDITIONAL") return "Conditional / Exceptions Apply";
    if (status === "ENFORCEABLE") return "Lawful / Enforceable";
    return status || "Information";
  }

  function cssClassForStatus(status) {
    if (status === "UNENFORCEABLE") return "void";
    if (status === "CONDITIONAL") return "conditional";
    if (status === "ENFORCEABLE") return "enforceable";
    return "";
  }

  function hideClarificationPanel() {
    const panel = document.getElementById("clarification-panel");
    if (panel) panel.classList.remove("active");
  }

  function showClarificationPanel(clarification) {
    const panel = document.getElementById("clarification-panel");
    const listEl = document.getElementById("clarification-questions");
    const chipsEl = document.getElementById("clarification-chips");
    const textarea = document.getElementById("scenario-input");

    if (!panel || !listEl || !chipsEl) return;

    listEl.innerHTML = "";
    clarification.missing.forEach((q) => {
      const li = document.createElement("li");
      li.textContent = q;
      listEl.appendChild(li);
    });

    chipsEl.innerHTML = "";
    clarification.quickChips.forEach((chipData) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = chipData.label;
      btn.addEventListener("click", () => {
        if (textarea) {
          textarea.value = `${textarea.value.trim()}${chipData.append}`.trim();
          textarea.focus();
        }
      });
      chipsEl.appendChild(btn);
    });

    panel.classList.add("active");
  }

  function renderResults(matchedRules, rawText) {
    const panel = document.getElementById("results-panel");
    const listEl = document.getElementById("results-list");
    if (!panel || !listEl) return;

    listEl.innerHTML = "";

    if (!matchedRules.length) {
      const card = document.createElement("div");
      card.className = "result-card";
      card.innerHTML = `
        <strong>No Direct Rule Match Yet</strong>
        <p style="margin:6px 0 0 0;">Try mentioning specific terms like <em>no pets</em>, <em>pet deposit</em>, <em>key deposit</em>, <em>post-dated cheques</em>, <em>rent increase</em>, <em>lease renewal</em>, <em>24 hours notice</em>, <em>Form N4</em>, <em>Form N12</em>, or <em>unauthorized occupant</em>, or browse the Encyclopedia below.</p>
      `;
      listEl.appendChild(card);
    } else {
      const intro = document.createElement("p");
      intro.className = "voice-status";
      intro.style.marginTop = "0";
      intro.textContent = `Showing ${matchedRules.length} matching Ontario RTA item(s) for: "${rawText.trim()}"`;
      listEl.appendChild(intro);

      matchedRules.forEach((rule) => {
        const card = document.createElement("div");
        const statusCls = cssClassForStatus(rule.status);
        card.className = `result-card ${statusCls}`;
        card.innerHTML = `
          <span class="badge ${statusCls}">${badgeLabelForStatus(rule.status)}</span>
          <h3 style="margin:4px 0 6px 0; font-size:1.12rem;">${rule.title} <span style="font-weight:500; font-size:0.9rem; color:#475569;">(${rule.citation})</span></h3>
          <p style="margin:0 0 8px 0;">${rule.summary}</p>
          <p style="margin:0; font-size:0.95rem;"><strong>Practical Next Step:</strong> ${rule.action}</p>
        `;
        listEl.appendChild(card);
      });
    }

    panel.classList.add("active");
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function runAnalysis() {
    const textarea = document.getElementById("scenario-input");
    const rawText = textarea ? textarea.value : "";
    const matchedRules = scoreRules(rawText);

    if (!bypassClarificationOnce) {
      const clarification = detectMissingContext(rawText, matchedRules);
      if (clarification.needsClarification) {
        showClarificationPanel(clarification);
        return;
      }
    }

    bypassClarificationOnce = false;
    hideClarificationPanel();
    renderResults(matchedRules, rawText);
  }

  function renderEncyclopedia() {
    const container = document.getElementById("encyclopedia-list");
    if (!container) return;

    const rules = getRules();
    if (!rules.length) {
      container.innerHTML = '<p class="voice-status">Rules database (laws-data.js) is not loaded yet.</p>';
      return;
    }

    const q = normalizeText(currentSearch);
    const filtered = rules.filter((rule) => {
      const statusMatch = currentFilter === "ALL" || rule.status === currentFilter;
      if (!statusMatch) return false;
      if (!q) return true;
      const haystack = normalizeText(
        `${rule.title} ${rule.citation} ${rule.summary} ${rule.action} ${(rule.keywords || []).join(" ")}`
      );
      return haystack.includes(q);
    });

    container.innerHTML = "";

    if (!filtered.length) {
      container.innerHTML = '<p class="voice-status">No rules match your current search or filter.</p>';
      return;
    }

    filtered.forEach((rule) => {
      const card = document.createElement("div");
      const statusCls = cssClassForStatus(rule.status);
      card.className = `result-card ${statusCls}`;
      card.innerHTML = `
        <span class="badge ${statusCls}">${badgeLabelForStatus(rule.status)}</span>
        <h3 style="margin:4px 0 6px 0; font-size:1.08rem;">${rule.title} <span style="font-weight:500; font-size:0.88rem; color:#475569;">(${rule.citation})</span></h3>
        <p style="margin:0 0 6px 0;">${rule.summary}</p>
        <p style="margin:0; font-size:0.93rem;"><strong>Practical Next Step:</strong> ${rule.action}</p>
      `;
      container.appendChild(card);
    });
  }

  function bindMatcherControls() {
    const analyzeBtn = document.getElementById("btn-analyze");
    const clearBtn = document.getElementById("btn-clear");
    const textarea = document.getElementById("scenario-input");
    const recheckBtn = document.getElementById("btn-clarify-recheck");
    const skipBtn = document.getElementById("btn-clarify-skip");
    const searchInput = document.getElementById("encyc-search");
    const filterButtons = document.querySelectorAll("#encyc-filters .chip");
    const sampleButtons = document.querySelectorAll(".sample-chips .chip");

    if (analyzeBtn) {
      analyzeBtn.addEventListener("click", () => {
        bypassClarificationOnce = false;
        runAnalysis();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (textarea) textarea.value = "";
        bypassClarificationOnce = false;
        hideClarificationPanel();
        const panel = document.getElementById("results-panel");
        const listEl = document.getElementById("results-list");
        if (panel) panel.classList.remove("active");
        if (listEl) listEl.innerHTML = "";
        if (window.ONTARIO_NAVIGATOR_VOICE && window.ONTARIO_NAVIGATOR_VOICE.stopSpeaking) {
          window.ONTARIO_NAVIGATOR_VOICE.stopSpeaking();
        }
      });
    }

    if (recheckBtn) {
      recheckBtn.addEventListener("click", () => {
        bypassClarificationOnce = false;
        runAnalysis();
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        bypassClarificationOnce = true;
        runAnalysis();
      });
    }

    sampleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sample = btn.getAttribute("data-sample") || "";
        if (textarea) {
          textarea.value = sample;
        }
        bypassClarificationOnce = true;
        runAnalysis();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        currentSearch = e.target.value || "";
        renderEncyclopedia();
      });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.getAttribute("data-filter") || "ALL";
        renderEncyclopedia();
      });
    });

    renderEncyclopedia();
  }

  window.APP_CHUNKS.matcherEngine = true;
  window.ONTARIO_NAVIGATOR_MATCHER = {
    runAnalysis,
    renderEncyclopedia,
    detectRole,
    detectMissingContext
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindMatcherControls);
  } else {
    bindMatcherControls();
  }
})();


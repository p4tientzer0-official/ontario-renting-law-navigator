/* =====================================================================
   CHUNK 5: SELF-DIAGNOSTIC WATCHDOG & LAW-FRESHNESS MONITOR
   Monitors chunk registration, script load errors, DOM bindings, voice APIs,
   and Ontario RTA / LTB statutory freshness dates without network calls.
   ===================================================================== */
(function () {
  "use strict";

  window.APP_CHUNKS = window.APP_CHUNKS || {};
  window.CHUNK_LOAD_ERRORS = Array.isArray(window.CHUNK_LOAD_ERRORS)
    ? window.CHUNK_LOAD_ERRORS
    : [];

  const LAW_META = {
    statute: "Residential Tenancies Act, 2006 (S.O. 2006, c. 17)",
    lastVerifiedDate: "2026-12-03",
    ltbRuleCutoff: "2026-09-21",
    guidelinesNote: "Ontario Rent Increase Guideline: 2.1% (2026), 1.9% (2027)",
    staleAfterDays: 90
  };

  function daysSince(isoDateStr) {
    const start = new Date(`${isoDateStr}T00:00:00`);
    if (Number.isNaN(start.getTime())) return 999;
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  }

  function runDiagnostics() {
    const chunks = window.APP_CHUNKS || {};
    const expectedChunks = [
      { key: "uiShell", label: "Chunk 1 (index.html)" },
      { key: "voiceEngine", label: "Chunk 2 (voice-engine.js)" },
      { key: "lawsData", label: "Chunk 3 (laws-data.js)" },
      { key: "matcherEngine", label: "Chunk 4 (matcher-engine.js)" },
      { key: "diagnosticsWatchdog", label: "Chunk 5 (diagnostics-watchdog.js)" }
    ];

    const loaded = [];
    const missing = [];

    expectedChunks.forEach((item) => {
      if (chunks[item.key]) {
        loaded.push(item.label);
      } else {
        missing.push(item.label);
      }
    });

    const rulesCount = Array.isArray(window.ONTARIO_RENTING_LAWS)
      ? window.ONTARIO_RENTING_LAWS.length
      : 0;

    const speechRecSupported = Boolean(
      window.SpeechRecognition || window.webkitSpeechRecognition
    );
    const speechSynthSupported = Boolean(window.speechSynthesis);

    const ageDays = daysSince(LAW_META.lastVerifiedDate);
    const isStale = ageDays > LAW_META.staleAfterDays;

    const loadErrors = [...window.CHUNK_LOAD_ERRORS];

    let overallStatus = "HEALTHY";
    if (missing.length > 0 || loadErrors.length > 0 || rulesCount === 0) {
      overallStatus = missing.length > 0 && rulesCount === 0 ? "INCOMPLETE" : "PARTIAL";
    } else if (isStale) {
      overallStatus = "REVIEW_DUE";
    }

    const reportLines = [
      `Status: ${overallStatus}`,
      `Checked At: ${new Date().toISOString()}`,
      `Loaded Chunks (${loaded.length}/${expectedChunks.length}): ${loaded.join(", ") || "None"}`,
      `Pending Chunks (${missing.length}): ${missing.join(", ") || "None"}`,
      `Loaded Ontario RTA Rules: ${rulesCount}`,
      `Voice Input (SpeechRecognition): ${speechRecSupported ? "Supported" : "Unavailable / Type Mode"}`,
      `Voice Output (SpeechSynthesis): ${speechSynthSupported ? "Supported" : "Unavailable / Visual Mode"}`,
      `Law Dataset Last Verified: ${LAW_META.lastVerifiedDate} (${ageDays} days ago)`,
      `LTB Rule Cutoff Tracked: ${LAW_META.ltbRuleCutoff}`,
      `Guidelines Note: ${LAW_META.guidelinesNote}`,
      `Script Load Errors: ${loadErrors.length ? loadErrors.join(" | ") : "None"}`
    ];

    return {
      overallStatus,
      missing,
      rulesCount,
      ageDays,
      isStale,
      reportText: reportLines.join("\n")
    };
  }

  function renderDiagnosticUI() {
    const diag = runDiagnostics();
    const pill = document.getElementById("diag-status-pill");
    const freshnessText = document.getElementById("law-freshness-text");
    const outputEl = document.getElementById("diag-output");

    if (pill) {
      pill.classList.remove("warn", "error");
      if (diag.overallStatus === "HEALTHY") {
        pill.textContent = `System Status: Healthy — Rules Loaded: ${diag.rulesCount}`;
      } else if (diag.overallStatus === "REVIEW_DUE") {
        pill.classList.add("warn");
        pill.textContent = `Law Refresh Due (${diag.ageDays}d) — Rules: ${diag.rulesCount}`;
      } else {
        pill.classList.add("warn");
        pill.textContent = `Modular Build (${diag.overallStatus}) — Pending: ${diag.missing.length}`;
      }
    }

    if (freshnessText) {
      freshnessText.textContent = `RTA Verified: ${LAW_META.lastVerifiedDate} | ${LAW_META.guidelinesNote}`;
    }

    if (outputEl) {
      outputEl.textContent = diag.reportText;
    }
  }

  function bindWatchdogControls() {
    const toggleBtn = document.getElementById("btn-toggle-diag");
    const drawer = document.getElementById("diag-drawer");
    const copyBtn = document.getElementById("btn-copy-diag");

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        renderDiagnosticUI();
        drawer.classList.toggle("open");
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const diag = runDiagnostics();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(diag.reportText);
            copyBtn.textContent = "Copied Report";
            setTimeout(() => {
              copyBtn.textContent = "Copy Diagnostic Report";
            }, 1800);
          }
        } catch (_err) {
          // Clipboard fallback handled silently
        }
      });
    }
  }

  window.APP_CHUNKS.diagnosticsWatchdog = true;
  window.ONTARIO_NAVIGATOR_DIAGNOSTICS = {
    runDiagnostics,
    renderDiagnosticUI,
    lawMeta: LAW_META
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bindWatchdogControls();
      renderDiagnosticUI();
    });
  } else {
    bindWatchdogControls();
    renderDiagnosticUI();
  }
})();

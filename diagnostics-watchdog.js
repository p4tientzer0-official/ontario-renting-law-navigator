/* =====================================================================
   CHUNK 5: DIAGNOSTICS-WATCHDOG.JS (System Health, Freshness & Crash Guard)
   Monitors all 5 modular chunks, displays RTA guideline freshness, and
   provides a consent-gated, zero-PII error report option to the creator.
   ===================================================================== */
(function () {
  'use strict';

  window.APP_CHUNKS = window.APP_CHUNKS || {};
  window.APP_CHUNKS.diagnosticsWatchdog = true;
  window.CHUNK_LOAD_ERRORS = window.CHUNK_LOAD_ERRORS || [];
  window.BOOT_RUNTIME_ERRORS = window.BOOT_RUNTIME_ERRORS || [];

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.DiagnosticWatchdog = {
    status: 'INITIALIZING',
    lastCheck: null,
    totalRulesTracked: 14,
    rtaVerificationDate: '2026-12-03',
    increaseGuidelines: { year2026: 2.1, year2027: 1.9 },
    reportEmail: 'p4tientzer0.official@protonmail.com',
    runtimeErrors: [],

    init: function () {
      this.lastCheck = new Date().toISOString();
      this.attachErrorBoundaries();
      this.verifyDependencies();
      this.renderFreshnessBadge();
      this.updateDiagnosticDrawer();
      this.bindFooterButtons();
    },

    verifyDependencies: function () {
      var requiredChunks = [
        'uiShell',
        'voiceEngine',
        'lawsData',
        'matcherEngine',
        'diagnosticsWatchdog'
      ];
      var missing = [];
      for (var i = 0; i < requiredChunks.length; i++) {
        var key = requiredChunks[i];
        if (!window.APP_CHUNKS[key]) {
          missing.push(key);
        }
      }

      if (Array.isArray(window.ONTARIO_RTA_LAWS) && window.ONTARIO_RTA_LAWS.length > 0) {
        this.totalRulesTracked = window.ONTARIO_RTA_LAWS.length;
      }

      var hasLoadErrors = window.CHUNK_LOAD_ERRORS.length > 0 || window.BOOT_RUNTIME_ERRORS.length > 0;
      var pill = document.getElementById('diag-status-pill');

      if (missing.length === 0 && !hasLoadErrors) {
        this.status = 'HEALTHY';
        if (pill) {
          pill.className = 'diag-pill';
          pill.textContent = 'System Status: Healthy (5/5 Modules)';
        }
      } else if (missing.length === 1 && missing[0] === 'voiceEngine' && !hasLoadErrors) {
        this.status = 'DEGRADED';
        if (pill) {
          pill.className = 'diag-pill warn';
          pill.textContent = 'System Status: Text Ready (Voice Unavailable)';
        }
      } else {
        this.status = 'ERROR';
        if (pill) {
          pill.className = 'diag-pill error';
          pill.textContent = 'System Status: Module Load Issue';
        }
        console.warn('DiagnosticWatchdog detected missing chunks or boot errors:', {
          missing: missing,
          chunkLoadErrors: window.CHUNK_LOAD_ERRORS,
          bootRuntimeErrors: window.BOOT_RUNTIME_ERRORS
        });
      }
    },

    renderFreshnessBadge: function () {
      var freshnessEl = document.getElementById('law-freshness-text');
      if (freshnessEl) {
        freshnessEl.textContent =
          'RTA Verified: ' +
          this.rtaVerificationDate +
          ' | Ontario Rent Increase Guideline: ' +
          this.increaseGuidelines.year2026 +
          '% (2026), ' +
          this.increaseGuidelines.year2027 +
          '% (2027)';
      }
    },

    generateDiagnosticReport: function (extraErrorContext) {
      // Zero-PII guarantee: never reads scenario-input or personal user text
      var reportData = {
        app: 'Ontario Renting Laws Navigator',
        status: this.status,
        checkedAt: this.lastCheck || new Date().toISOString(),
        rtaVerifiedDate: this.rtaVerificationDate,
        rentGuidelines: this.increaseGuidelines,
        rulesTracked: this.totalRulesTracked,
        onlineStatus: navigator.onLine ? 'online' : 'offline',
        screenSize: window.innerWidth + 'x' + window.innerHeight,
        browserUserAgent: navigator.userAgent,
        chunksLoaded: window.APP_CHUNKS,
        chunkLoadErrors: window.CHUNK_LOAD_ERRORS,
        bootRuntimeErrors: window.BOOT_RUNTIME_ERRORS,
        runtimeErrors: this.runtimeErrors
      };

      if (extraErrorContext) {
        reportData.latestCrash = extraErrorContext;
      }

      return JSON.stringify(reportData, null, 2);
    },

    updateDiagnosticDrawer: function (extraErrorContext) {
      var outputEl = document.getElementById('diag-output');
      if (outputEl) {
        outputEl.textContent = this.generateDiagnosticReport(extraErrorContext);
      }
    },

    copyDiagnosticReport: function (buttonEl, extraErrorContext) {
      var text = this.generateDiagnosticReport(extraErrorContext);
      var originalLabel = buttonEl ? buttonEl.textContent : '';

      function markCopied() {
        if (buttonEl) {
          buttonEl.textContent = 'Copied!';
          setTimeout(function () {
            buttonEl.textContent = originalLabel;
          }, 2000);
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {
          fallbackCopy(text, markCopied);
        });
      } else {
        fallbackCopy(text, markCopied);
      }
    },

    requestPermissionAndEmailReport: function (extraErrorContext) {
      var consentMessage =
        'Send an anonymous technical diagnostic report to the app creator (' +
        this.reportEmail +
        ')?\n\n' +
        'Privacy Guarantee:\n' +
        '- Includes ONLY module health status, browser type, and technical error codes.\n' +
        '- Includes ZERO personal information and NOTHING you typed into the scenario box.\n\n' +
        'Select OK to open your email app with the pre-filled report, or Cancel to stay on this page.';

      var userApproved = window.confirm(consentMessage);
      if (!userApproved) {
        return;
      }

      var report = this.generateDiagnosticReport(extraErrorContext);
      var subject = encodeURIComponent(
        'Ontario Renting Laws Navigator - Anonymous Technical Diagnostic Report'
      );
      var body = encodeURIComponent(
        'Hello,\n\n' +
          'I am sharing an anonymous technical diagnostic report from the Ontario Renting Laws Navigator.\n' +
          '(No personal information or scenario text is included.)\n\n' +
          '--- BEGIN ANONYMOUS DIAGNOSTIC REPORT ---\n' +
          report +
          '\n--- END ANONYMOUS DIAGNOSTIC REPORT ---\n'
      );

      var mailtoLink = 'mailto:' + this.reportEmail + '?subject=' + subject + '&body=' + body;
      try {
        window.location.href = mailtoLink;
      } catch (e) {
        console.error('Failed to open mailto client:', e);
        alert(
          'Your browser blocked opening the email app automatically. Open "System Diagnostics & Law Check" in the footer and tap "Copy Diagnostic Report" instead.'
        );
      }
    },

    bindFooterButtons: function () {
      var self = this;

      var toggleBtn = document.getElementById('btn-toggle-diag');
      var drawer = document.getElementById('diag-drawer');
      if (toggleBtn && drawer) {
        toggleBtn.addEventListener('click', function () {
          self.verifyDependencies();
          self.updateDiagnosticDrawer();
          drawer.classList.toggle('open');
        });
      }

      var copyBtn = document.getElementById('btn-copy-diag');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          self.copyDiagnosticReport(copyBtn);
        });
      }

      var reportIssueBtn = document.getElementById('btn-report-issue');
      if (reportIssueBtn) {
        reportIssueBtn.addEventListener('click', function () {
          self.requestPermissionAndEmailReport();
        });
      }

      var emailDiagBtn = document.getElementById('btn-email-diag');
      if (emailDiagBtn) {
        emailDiagBtn.addEventListener('click', function () {
          self.requestPermissionAndEmailReport();
        });
      }
    },

    attachErrorBoundaries: function () {
      var self = this;

      window.onerror = function (message, source, lineno, colno) {
        var fileLabel = source ? String(source).split('/').pop() : 'unknown';
        self.handleFatalError('Runtime Error', message, {
          file: fileLabel,
          line: lineno || 0,
          column: colno || 0
        });
        return false;
      };

      window.onunhandledrejection = function (event) {
        var reasonText =
          event && event.reason
            ? event.reason.message || String(event.reason)
            : 'Unhandled promise rejection';
        self.handleFatalError('Async Operation Error', reasonText, {});
      };
    },

    handleFatalError: function (context, message, details) {
      this.status = 'CRASHED';
      var crashRecord = {
        context: context,
        message: String(message || 'Unexpected error'),
        details: details || {},
        time: new Date().toISOString()
      };
      this.runtimeErrors.push(crashRecord);
      this.updateDiagnosticDrawer(crashRecord);

      var pill = document.getElementById('diag-status-pill');
      if (pill) {
        pill.className = 'diag-pill error';
        pill.textContent = 'System Status: Error Detected';
      }

      console.error('DiagnosticWatchdog Fatal Error [' + context + ']:', message, details);
      this.renderCrashOverlay(crashRecord);
    },

    renderCrashOverlay: function (crashRecord) {
      if (document.getElementById('fatal-crash-overlay')) return;

      var overlay = document.createElement('div');
      overlay.id = 'fatal-crash-overlay';
      overlay.setAttribute('role', 'alertdialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'crash-title');

      Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        backgroundColor: 'rgba(15, 23, 42, 0.82)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        zIndex: '10000',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      });

      overlay.innerHTML =
        '<div style="background:#ffffff; max-width:540px; width:100%; padding:24px; border-radius:12px; box-shadow:0 12px 28px rgba(0,0,0,0.25); border-left:6px solid #dc2626;">' +
        '<h2 id="crash-title" style="margin:0 0 10px 0; font-size:1.35rem; font-weight:800; color:#991b1b;">' +
        'Unexpected Technical Interruption' +
        '</h2>' +
        '<p style="margin:0 0 16px 0; line-height:1.5; font-size:1rem; color:#334155;">' +
        'The <strong>Ontario Renting Laws Navigator</strong> ran into a technical error and paused to prevent displaying incomplete information. Nothing you typed was saved or sent.' +
        '</p>' +
        '<div style="background:#f8fafc; padding:12px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:18px; font-family:monospace; font-size:0.85rem; color:#1e293b; overflow-x:auto;">' +
        '<strong>Type:</strong> ' +
        escapeHtml(crashRecord.context) +
        '<br><strong>Details:</strong> ' +
        escapeHtml(crashRecord.message) +
        '</div>' +
        '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
        '<button id="crash-email-report-btn" type="button" style="flex:1; min-width:210px; padding:12px 16px; background:#0f4c81; color:#ffffff; border:none; border-radius:8px; font-weight:700; cursor:pointer; font-size:0.95rem;">' +
        'Email Anonymous Report to Creator' +
        '</button>' +
        '<button id="crash-copy-report-btn" type="button" style="padding:12px 16px; background:#e2e8f0; color:#1e293b; border:none; border-radius:8px; font-weight:600; cursor:pointer; font-size:0.95rem;">' +
        'Copy Error Details' +
        '</button>' +
        '<button type="button" onclick="window.location.reload();" style="padding:12px 16px; background:#e2e8f0; color:#1e293b; border:none; border-radius:8px; font-weight:600; cursor:pointer; font-size:0.95rem;">' +
        'Reload Page' +
        '</button>' +
        '</div>' +
        '</div>';

      document.body.appendChild(overlay);

      var self = this;
      var emailBtn = document.getElementById('crash-email-report-btn');
      if (emailBtn) {
        emailBtn.addEventListener('click', function () {
          self.requestPermissionAndEmailReport(crashRecord);
        });
      }

      var copyBtn = document.getElementById('crash-copy-report-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          self.copyDiagnosticReport(copyBtn, crashRecord);
        });
      }
    }
  };

  function fallbackCopy(text, onDone) {
    var temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      if (onDone) onDone();
    } catch (e) {
      console.error('Fallback copy failed:', e);
    }
    document.body.removeChild(temp);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      window.DiagnosticWatchdog.init();
    });
  } else {
    window.DiagnosticWatchdog.init();
  }
})();

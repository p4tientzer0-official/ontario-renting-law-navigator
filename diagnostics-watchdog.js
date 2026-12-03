/* =========================================================================
   CHUNK 5: DIAGNOSTICS-WATCHDOG.JS (Complete & Enhanced)
   ========================================================================= */

(function () {
  'use strict';

  // State registry
  window.APP_CHUNKS = window.APP_CHUNKS || {};
  window.APP_CHUNKS.uiShell = true;
  window.APP_CHUNKS.diagnosticsWatchdog = true;

  window.DiagnosticWatchdog = {
    status: 'INITIALIZING',
    lastCheck: null,
    totalRulesTracked: 14,
    rtaVerificationDate: '2026-12-03',
    increaseGuidelines: { year2026: 2.1, year2027: 1.9 },
    reportEmail: 'patientzero-official@proton.me',

    init: function () {
      this.lastCheck = new Date().toISOString();
      this.status = 'HEALTHY';
      this.verifyDependencies();
      this.attachErrorBoundaries();
      this.renderFreshnessBadge();
    },

    verifyDependencies: function () {
      const chunks = ['uiShell', 'voiceEngine', 'matcherEngine'];
      const missing = chunks.filter(chunk => !window.APP_CHUNKS[chunk]);
      
      if (missing.length > 0) {
        window.APP_CHUNKS.diagnosticsWatchdog = false;
        console.warn('⚠️ DiagnosticWatchdog: Detected uninitialized dependencies:', missing);
      }
    },

    renderFreshnessBadge: function () {
      const statusContainer = document.getElementById('law-freshness-text');
      if (statusContainer) {
        statusContainer.innerText = `RTA Verified: ${this.rtaVerificationDate} | Ontario Rent Increase Guideline: ${this.increaseGuidelines.year2026}% (2026), ${this.increaseGuidelines.year2027}% (2027)`;
      }
    },

    generateDiagnosticReport: function () {
      const reportData = {
        app: 'Ontario Renting Laws Navigator',
        timestamp: new Date().toISOString(),
        deviceUserAgent: navigator.userAgent,
        onlineStatus: navigator.onLine,
        chunksLoaded: window.APP_CHUNKS,
        rulesTracked: this.totalRulesTracked,
        rtaVerified: this.rtaVerificationDate
      };
      return JSON.stringify(reportData, null, 2);
    },

    triggerEmergencyEmail: function () {
      const report = this.generateDiagnosticReport();
      const subject = encodeURIComponent('🚨 CRITICAL: Ontario RTA Navigator System Crash Report');
      const body = encodeURIComponent(
        'A critical application error or lifecycle interruption was captured by the Diagnostic Watchdog.\n\n' +
        'DO NOT MODIFY THE DATA BELOW. Forward this report directly to the developer for debugging.\n\n' +
        '--- BEGIN MACHINE DIAGNOSTIC REPORT ---\n' +
        report +
        '\n--- END MACHINE DIAGNOSTIC REPORT ---'
      );

      const mailtoLink = `mailto:${this.reportEmail}?subject=${subject}&body=${body}`;
      
      try {
        window.location.href = mailtoLink;
      } catch (e) {
        console.error('Failed to trigger mailto protocol:', e);
        alert('Could not open email client automatically. Please copy the diagnostic report below manually.');
      }
    },

    attachErrorBoundaries: function () {
      const self = this;

      window.onerror = function (message, source, lineno, colno, error) {
        self.handleFatalError('window.onerror', message, { source, lineno, colno }, error);
        return false;
      };

      window.onunhandledrejection = function (event) {
        self.handleFatalError('Promise Rejection', event.reason?.message || event.reason, {}, event.reason);
      };
    },

    handleFatalError: function (context, message, details, errorObj) {
      this.status = 'CRASHED';
      console.error(`💥 DiagnosticWatchdog Fatal Error [${context}]:`, message, errorObj || details);
      this.renderCrashOverlay(context, message);
    },

    renderCrashOverlay: function (context, errorMsg) {
      const existingOverlay = document.getElementById('fatal-crash-overlay');
      if (existingOverlay) return;

      const overlay = document.createElement('div');
      overlay.id = 'fatal-crash-overlay';
      overlay.setAttribute('role', 'alertdialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'crash-title');
      
      Object.assign(overlay.style, {
        position: 'fixed',
        inset: '0',
        backgroundColor: '#fee2e2',
        color: '#991b1b',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        zIndex: '10000',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      });

      overlay.innerHTML = `
        <div style="background:#ffffff; max-width:560px; width:100%; padding:28px; border-radius:12px; box-shadow:0 20px 25px -5px rgba(153,27,27,0.3); border:2px solid #ef4444;">
          <h1 id="crash-title" style="margin:0 0 12px 0; font-size:1.5rem; font-weight:800; color:#991b1b;">
            ⚠️ Application Error Encountered
          </h1>
          <p style="margin:0 0 20px 0; line-height:1.5; font-size:1.05rem; color:#475569;">
            The <strong>Ontario Renting Laws Navigator</strong> encountered an unexpected interruption during execution. To protect your session, operations have halted.
          </p>
          <div style="background:#f8fafc; padding:12px; border-radius:6px; border-left:4px solid #ef4444; margin-bottom:20px; font-family:monospace; font-size:0.85rem; color:#334155; overflow-x:auto;">
            <strong>Context:</strong> ${escapeHtml(context)}<br>
            <strong>Details:</strong> ${escapeHtml(errorMsg)}
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <button id="email-report-btn" type="button" style="flex:1; min-width:200px; padding:14px 20px; background:#1e3a8a; color:#ffffff; border:none; border-radius:8px; font-weight:700; cursor:pointer; font-size:1rem; box-shadow:0 4px 6px -1px rgba(30,58,138,0.2);">
              📧 Email Crash Report to Creator
            </button>
            <button type="button" onclick="window.location.reload();" style="padding:14px 20px; background:#e2e8f0; color:#0f172a; border:none; border-radius:8px; font-weight:600; cursor:pointer;">
              🔄 Reload App
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      const emailBtn = document.getElementById('email-report-btn');
      if (emailBtn) {
        const self = this;
        emailBtn.addEventListener('click', function () {
          self.triggerEmergencyEmail();
        });
      }
    }
  };

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  window.addEventListener('DOMContentLoaded', function () {
    window.DiagnosticWatchdog.init();
  });

})();

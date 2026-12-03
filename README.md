# Ontario Renting Laws Navigator

A plain-language legal guidance tool for tenants and small landlords in Ontario, Canada. Built strictly for local compliance under the Residential Tenancies Act, 2006.

## Zero-Data Privacy Shield

This application operates entirely client-side. No user scenarios, IP addresses, or personal details are ever transmitted, logged, or stored on external servers.

## Core Features

1. **Voice & Text Scenarios:** Speak naturally or type your leasing situation.
2. **Statutory Breakdown:** Instantly matches your facts against specific RTA statutes.
3. **Red-Flags Encyclopedia:** Browse common lease clauses, tenant protections, and compliance rules.
4. **Self-Diagnostic Watchdog:** Continuously verifies data freshness, OS guidelines, and script integrity.

## Built-in Safeguards

- **First-Visit Notice Gate:** Forces acknowledgment that the tool provides general educational information only, not legal advice.
- **Mandatory Redirection:** Users who do not agree are immediately redirected to the official Ontario Ministry Statutes website.

## Technical Architecture

Built on a modular, zero-build process across five dedicated files:
- `index.html`: Visual UI shell, responsive styling, and modalmarkup.
- `voice-engine.js`: Web Speech API integration for hands-free accessibility.
- `laws-data.js`: Verified database of Ontario RTA sections and legal principles.
- `matcher-engine.js`: Semantic scenario analysis and statutory cross-referencing.
- `diagnostics-watchdog.js`: Runtime chunk verification and error boundary monitoring.

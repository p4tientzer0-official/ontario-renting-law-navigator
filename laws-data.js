/* =====================================================================
   CHUNK 3: VERIFIED ONTARIO RENTING LAWS DATABASE (TENANTS & LANDLORDS)
   To update annual rent guidelines, LTB notice rules, or add clauses later,
   edit ONLY this file without touching index.html or matcher-engine.js.
   ===================================================================== */
(function () {
  "use strict";

  window.APP_CHUNKS = window.APP_CHUNKS || {};

  window.ONTARIO_RENTING_LAWS = [
    {
      id: "no-pets-clause",
      audience: "TENANT",
      status: "UNENFORCEABLE",
      title: "'No Pets' Lease Clauses & Pet Bans",
      citation: "RTA s. 14",
      keywords: ["pet", "pets", "no pets", "dog", "cat", "animal", "ban"],
      summary:
        "In a standard Ontario residential tenancy, a 'no pets' clause in a lease is void and cannot be used to evict a tenant for having a pet.",
      action:
        "Exceptions apply if the unit is in a condominium with valid condo corporation pet restrictions or if an LTB order applies (e.g., severe allergies or dangerous animal under RTA s. 76). Check condo rules before moving in."
    },
    {
      id: "pet-damage-security-deposits",
      audience: "TENANT",
      status: "UNENFORCEABLE",
      title: "Pet Deposits, Damage Deposits & Cleaning Fees",
      citation: "RTA s. 105–108",
      keywords: ["pet deposit", "damage deposit", "security deposit", "cleaning fee", "deposit"],
      summary:
        "Landlords cannot demand a pet deposit, damage/security deposit, or mandatory cleaning fee. Only a Last Month's Rent (LMR) deposit (up to one month's rent) and a refundable key/fob deposit up to actual replacement cost are permitted.",
      action:
        "If an illegal deposit was collected, you can request its return or apply to the LTB for a refund."
    },
    {
      id: "post-dated-cheques-auto-pay",
      audience: "TENANT",
      status: "UNENFORCEABLE",
      title: "Mandatory Post-Dated Cheques or Pre-Authorized Payments",
      citation: "RTA s. 108; O. Reg. 516/06",
      keywords: ["post-dated", "post dated", "cheques", "pre-authorized", "automatic payment", "e-transfer"],
      summary:
        "A landlord cannot require post-dated cheques or pre-authorized debit/credit payments as a condition of entering or continuing a tenancy.",
      action:
        "You and the landlord can mutually agree on a convenient payment method, but you cannot be forced into post-dated cheques or auto-debit."
    },
    {
      id: "auto-month-to-month-renewal",
      audience: "TENANT",
      status: "UNENFORCEABLE",
      title: "Forced Lease Renewal, New Fixed Term or Move-Out at Term End",
      citation: "RTA s. 37–38",
      keywords: ["renew", "renewal", "new lease", "fixed term", "month to month", "month-to-month", "move out", "end of lease"],
      summary:
        "When a fixed-term tenancy (such as a 1-year lease) ends, it automatically converts to a month-to-month tenancy on the same terms. A landlord cannot force you to sign a new lease or move out just because the fixed term ended.",
      action:
        "If you choose to end a monthly tenancy, you generally give at least 60 days' written notice on LTB Form N9 aligned with the end of a rental period."
    },
    {
      id: "rent-increase-guideline-2026-2027",
      audience: "BOTH",
      status: "CONDITIONAL",
      title: "Annual Rent Increase Guideline & 90-Day Notice (2026: 2.1% | 2027: 1.9%)",
      citation: "RTA s. 6.1, s. 116, s. 119–120",
      keywords: ["rent increase", "raise rent", "rent hike", "guideline", "2.1%", "1.9%", "n1", "n2", "2018"],
      summary:
        "For rent-controlled units (first occupied for residential purposes on or before Nov 15, 2018), rent increases are capped at the provincial guideline (2.1% in 2026; 1.9% in 2027) without LTB approval, at least 12 months after move-in or the last increase, with at least 90 days' written notice on the proper LTB form. Units first occupied after Nov 15, 2018 are exempt from the percentage cap, but still require 12 months between increases and 90 days' written notice.",
      action:
        "Verify occupancy date before Nov 15, 2018, confirm at least 12 months have passed and 90 days' notice was given on Form N1 (or N2 if exempt), and check LTB forms."
    },
    {
      id: "repairs-maintenance-deductibles",
      audience: "BOTH",
      status: "CONDITIONAL",
      title: "Repairs, Maintenance & Repair Deductible Clauses",
      citation: "RTA s. 20; O. Reg. 517/06",
      keywords: ["repair", "repairs", "maintenance", "fridge", "stove", "heat", "leak", "deductible", "broken"],
      summary:
        "Landlords must keep the rental unit and vital services/appliances in a good state of repair and fit for habitation, even if the tenant knew of an issue before moving in. Clauses shifting routine landlord repair costs or deductibles onto tenants are generally void.",
      action:
        "Tenants are responsible for ordinary cleanliness and repairing damage caused by wilful or negligent conduct of the tenant or guests. Report repair needs in writing promptly."
    },
    {
      id: "entry-notice-24-hours",
      audience: "BOTH",
      status: "CONDITIONAL",
      title: "24-Hour Written Notice for Landlord Entry (8:00 a.m. – 8:00 p.m.)",
      citation: "RTA s. 25–27",
      keywords: ["enter", "entry", "24 hours", "24-hour", "inspection", "show unit", "privacy", "notice"],
      summary:
        "Except in emergencies or with consent at the time of entry, a landlord must give at least 24 hours' written notice stating a valid reason and a reasonable time window between 8:00 a.m. and 8:00 p.m.",
      action:
        "Landlords: put the date, time window (8 a.m.–8 p.m.), and permitted reason in writing at least 24 hours ahead. Tenants: document any unannounced or improper entry."
    },
    {
      id: "guests-and-roommates",
      audience: "TENANT",
      status: "UNENFORCEABLE",
      title: "Banning Overnight Guests or Charging Guest Fees",
      citation: "RTA s. 22",
      keywords: ["guest", "guests", "overnight", "visitor", "roommate", "partner", "friend"],
      summary:
        "A landlord cannot prohibit guests or charge extra fees for occasional visitors/overnight guests in a rental unit covered by the RTA.",
      action:
        "Ensure guests do not cause serious property damage, illegal acts, or unreasonable interference with other residents."
    },
    {
      id: "shared-kitchen-bath-exemption",
      audience: "BOTH",
      status: "CONDITIONAL",
      title: "Shared Kitchen or Bathroom with Owner (RTA Exemption)",
      citation: "RTA s. 5(i)",
      keywords: ["shared", "share", "kitchen", "bathroom", "owner lives", "landlord lives", "roommate"],
      summary:
        "If a tenant must share a kitchen or bathroom with the owner or the owner's spouse, parents, or children, the living accommodation is generally exempt from most RTA protections.",
      action:
        "Clarify living arrangements and put clear written house/occupancy terms in place upfront."
    },
    {
      id: "mandatory-ontario-standard-lease",
      audience: "BOTH",
      status: "ENFORCEABLE",
      title: "Mandatory Ontario Standard Lease (Form 2229E)",
      citation: "RTA s. 12.1",
      keywords: ["standard lease", "2229e", "written lease", "21 days", "withhold rent"],
      summary:
        "Most residential tenancies entered into on or after April 30, 2018 must use the mandatory Ontario Standard Lease form. If a landlord fails to provide it within 21 days of a tenant's written request, specific rent-withholding rules may apply.",
      action:
        "Landlords: use the current official Ontario Standard Lease. Tenants: make any request for the standard lease in writing and keep a copy."
    },
    {
      id: "no-self-help-lockouts-utilities",
      audience: "BOTH",
      status: "UNENFORCEABLE",
      title: "Lockouts, Changing Locks Without Consent & Utility Shutoffs",
      citation: "RTA s. 21, s. 24, s. 39",
      keywords: ["lockout", "locked out", "change locks", "heat", "water", "electricity", "shut off", "sheriff", "evict"],
      summary:
        "Landlords cannot lock a tenant out, change locks without agreement/authority, or deliberately cut off heat, water, or electricity—even over unpaid rent. Only the LTB can order an eviction, and enforcement occurs through the Court Enforcement Office (Sheriff).",
      action:
        "If locked out or cut off from vital services, contact the Rental Housing Enforcement Unit (1-888-772-9277) and get legal help immediately."
    },
    {
      id: "unpaid-rent-form-n4-2026",
      audience: "LANDLORD",
      status: "ENFORCEABLE",
      title: "Unpaid Rent Notice (Form N4 — 7-Day Notice Rule as of Sept 21, 2026)",
      citation: "RTA s. 59; LTB Form N4 (2026/09)",
      keywords: ["unpaid rent", "late rent", "arrears", "n4", "form n4", "7 days", "seven days", "eviction"],
      summary:
        "Wait until the day after rent is due before serving Form N4. Under LTB rules effective September 21, 2026, Form N4 provides a 7-day notice period (plus applicable mail/service days) to pay rent in full before an L1 application can be filed.",
      action:
        "Use the current LTB Form N4 (2026/09), calculate termination and service dates carefully, and include only lawful rent amounts."
    },
    {
      id: "landlord-own-use-form-n12-2026",
      audience: "LANDLORD",
      status: "CONDITIONAL",
      title: "Landlord's Own Use (Form N12 — Good Faith & Sept 21, 2026 Notice/Compensation Rule)",
      citation: "RTA s. 48; LTB Form N12",
      keywords: ["n12", "form n12", "own use", "family", "move in", "compensation", "120 days", "60 days"],
      summary:
        "A landlord (or qualifying family member/caregiver) may seek possession for personal/family residential use in genuine good faith for at least 12 months. Under updates effective September 21, 2026, giving at least 120 days' notice for personal/family own use waives the 1-month compensation requirement, whereas 60 days' notice still requires compensation.",
      action:
        "Confirm genuine good-faith intent, select the proper notice period and compensation rule on current Form N12, and file Form L2 with the LTB if needed."
    },
    {
      id: "unauthorized-occupant-form-a2",
      audience: "LANDLORD",
      status: "CONDITIONAL",
      title: "Unauthorized Occupants Remaining After Tenant Leaves (Form A2)",
      citation: "RTA s. 100; LTB Form A2",
      keywords: ["squatter", "unauthorized", "occupant", "left behind", "a2", "form a2", "60 days"],
      summary:
        "If a tenant vacates or transfers occupancy without consent and an unauthorized person remains, a landlord may apply to the LTB using Form A2—generally within 60 days of discovering the unauthorized occupancy—provided rent is not accepted in a way that creates a new tenancy.",
      action:
        "Document dates carefully, avoid accepting rent as a new tenancy, and apply promptly using LTB Form A2."
    }
  ];

  window.APP_CHUNKS.lawsData = true;
})();

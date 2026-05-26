const rupee = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const commonFolder =
  "https://karnatakadigital-my.sharepoint.com/:f:/g/personal/vikas_vishwakarma_karnatakadigital_in/IgAmDJC0LXVsT4yWD2fmmkDCAd-nsJB4-JnmRiHs0mlvFqA?e=g14TrC";

const trackerForm = "https://docs.google.com/forms/d/1NOs46VavazTo-2LurzfV-mDaaf_4cl46ii1U4z7soLw/viewform";

const money = (value) => rupee.format(Math.max(0, Math.round(Number(value) || 0)));
const val = (form, name) => Number(form.get(name) || 0);
const choice = (form, name) => String(form.get(name) || "");
const clamp = (value, min, max) => Math.max(min, Math.min(Number(value) || 0, max));
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const numberField = (name, label, placeholder, help = "") => ({
  name,
  label,
  placeholder,
  help,
  type: "number"
});

const selectField = (name, label, options, help = "") => ({
  name,
  label,
  options,
  help,
  type: "select"
});

const ynField = (name, label, help = "", defaultYes = false) =>
  selectField(name, label, [
    ...(defaultYes ? [["yes", "Yes"], ["no", "No"]] : [["no", "No"], ["yes", "Yes"]])
  ], help);

const incentives = [
  {
    id: "sgst",
    title: "State GST Reimbursement",
    badge: "SGST",
    source: "OPG section 4.1",
    amount: "50% of Net SGST, capped at 100% of Fixed Capital Investment",
    timeline: "Claim once a year, within 1 year after the financial year in which GST was incurred",
    bestFor: "Startups that paid Karnataka SGST after commencement of commercial production",
    answer:
      "If your startup has paid Net SGST in Karnataka and has eligible FCI, estimate 50% of Net SGST but stop at the remaining FCI cap.",
    description:
      "GoK reimburses eligible startups for annual State GST. FCI can include equipment such as laptops, printers, cameras, electronic devices, lab equipment, prototyping equipment, fixtures, and furniture used to operationalise the business. Land and building are excluded.",
    form: "https://docs.google.com/forms/d/1TACjnzDUt6Z5Jd-SFQTKkwQ6BuXAzZGzFGaE4auOz30/edit",
    docsName: "Annexure 1_SGST Reimbursement & Notarised Affidavit",
    facts: {
      cap: "50% Net SGST; total cap = 100% of FCI",
      window: "7 years from commercial production",
      claim: "Yearly; within 1 year after FY end"
    },
    formula: "Eligible = min(50% of Net SGST paid, remaining FCI cap)",
    fields: [
      numberField("netSgst", "Net SGST paid for claim year", "Example: 250000"),
      numberField("fci", "Eligible Fixed Capital Investment excluding land/building", "Example: 800000"),
      numberField("claimedEarlier", "SGST reimbursement already received under this policy", "Example: 0"),
      numberField("yearsProduction", "Years since commencement of commercial production", "Example: 2"),
      ynField("turnoverBreach", "Turnover crossed Rs. 200 crore in any year?")
    ],
    calculate(form) {
      const netSgst = val(form, "netSgst");
      const fci = val(form, "fci");
      const claimedEarlier = val(form, "claimedEarlier");
      const yearsProduction = val(form, "yearsProduction");
      const blockers = [];

      if (yearsProduction > 7) blockers.push("SGST reimbursement is available for 7 years from commencement of commercial production.");
      if (choice(form, "turnoverBreach") === "yes") blockers.push("The startup definition turnover threshold has been crossed; verify eligibility before applying.");

      const fiftyPercent = netSgst * 0.5;
      const remainingFci = Math.max(0, fci - claimedEarlier);
      const eligible = blockers.length ? 0 : Math.min(fiftyPercent, remainingFci);
      return {
        eligible,
        formula: "50% of Net SGST, restricted by remaining FCI cap.",
        breakdown: [
          ["50% of Net SGST", money(fiftyPercent)],
          ["Remaining FCI cap", money(remainingFci)],
          ["Estimated claim", money(eligible)]
        ],
        blockers
      };
    },
    checklist: [
      "GST registration certificate",
      "CA-certified year-wise or monthly / quarterly Net GST paid statement",
      "GST returns for the claim year",
      "Bank statements highlighting GST transactions",
      "Notarised affidavit as per Annexure 10.2",
      "FCI invoices, receipts, and CA-certified fixed capital investment statement"
    ],
    cautions: [
      "Land and building are not counted as FCI.",
      "Claims must be filed once a year and within the OPG timeline."
    ],
    nextSteps: [
      "Match GST return values with CA-certified Net SGST statement.",
      "Prepare the FCI proof file before opening the form.",
      "Apply, then update the tracker if KITS asks for clarification."
    ]
  },
  {
    id: "patent",
    title: "Patent Reimbursement",
    badge: "IP",
    source: "OPG section 4.2",
    amount: "75% of actual expenses, up to Rs. 15 lakh per year; max 5 unique patent applications",
    timeline: "Claim within 1 year from patent filing",
    bestFor: "Domestic or international patent filings by registered startups",
    answer:
      "For a valid non-provisional patent filing, estimate 75% of actual eligible filing expenses subject to the annual cap. Post-filing immediate support is limited to the government fee component.",
    description:
      "The policy supports patent filing costs for startups registered with KITS. Eligible expenses include statutory government fees and non-government fees such as attorney, consultancy, searches, and documentation. Provisional patents and patents with change of assignee are not reimbursed.",
    form: "https://docs.google.com/forms/d/1pPCUaeSAzEdWFISG2C07zb8rdpfKZ3eJz9MM_kLYM_U/edit",
    docsName: "Annexure 1 Patent Filing & Notarised Affidavit",
    facts: {
      cap: "75% expense; Rs. 15 lakh/year",
      window: "Within 1 year of filing",
      claim: "Max 5 unique patent applications/year"
    },
    formula: "Eligible = min(75% of actual patent filing expenses, remaining Rs. 15 lakh annual cap)",
    fields: [
      selectField("stage", "Claim stage", [
        ["filing", "Post filing"],
        ["grant", "Post grant"]
      ]),
      numberField("govtFee", "Government / statutory patent fees paid", "Example: 400000"),
      numberField("nonGovtFee", "Attorney, consultancy, search, documentation cost", "Example: 400000"),
      numberField("claimedValue", "Patent reimbursement already received this financial year", "Example: 0"),
      numberField("claimsThisYear", "Unique patent applications already claimed this year", "Example: 0"),
      numberField("monthsSinceFiling", "Months since patent filing", "Example: 4"),
      ynField("provisional", "Is this only a provisional patent?"),
      ynField("assigneeChange", "Has there been a change of assignee?")
    ],
    calculate(form) {
      const stage = choice(form, "stage");
      const govtFee = val(form, "govtFee");
      const nonGovtFee = val(form, "nonGovtFee");
      const claimedValue = val(form, "claimedValue");
      const claimsThisYear = val(form, "claimsThisYear");
      const monthsSinceFiling = val(form, "monthsSinceFiling");
      const blockers = [];

      if (choice(form, "provisional") === "yes") blockers.push("Expenses related to provisional patents are not reimbursed under the OPG.");
      if (choice(form, "assigneeChange") === "yes") blockers.push("Patents with change of assignee are not considered for reimbursement.");
      if (claimsThisYear >= 5) blockers.push("A single startup can claim only 5 unique patent applications in a year.");
      if (monthsSinceFiling > 12) blockers.push("Patent reimbursement should be claimed within 1 year from the date of filing.");

      const total = govtFee + nonGovtFee;
      const annualCap = Math.max(0, 1500000 - claimedValue);
      const totalEligible = Math.min(total * 0.75, annualCap);
      const immediate = Math.min(govtFee * 0.75 * 0.6, totalEligible);
      const shownEligible = stage === "filing" ? immediate : totalEligible;
      const later = Math.max(0, totalEligible - immediate);
      const eligible = blockers.length ? 0 : shownEligible;

      return {
        eligible,
        formula:
          stage === "filing"
            ? "Post filing: immediate estimate = 60% of the 75% eligible government fee component. Balance is subject to verification and Approval Committee decision."
            : "Post grant: 75% of total eligible patent filing cost, subject to remaining annual cap.",
        breakdown: [
          ["75% of total patent expense", money(total * 0.75)],
          ["Remaining annual cap", money(annualCap)],
          [stage === "filing" ? "Immediate estimate" : "Estimated claim", money(eligible)],
          ...(stage === "filing" ? [["Possible later balance", money(blockers.length ? 0 : later)]] : [])
        ],
        blockers
      };
    },
    checklist: [
      "Patent filing proof and payment proof",
      "Relevant invoices and receipts",
      "Bank statements highlighting patent expenditure",
      "Notarised affidavit as per Annexure 10.2",
      "For post-grant claim: patent grant proof"
    ],
    cautions: [
      "Second claim under the same patent application is not treated as a separate policy claim.",
      "Keep government and non-government patent expenses separated for easier verification."
    ],
    nextSteps: [
      "Confirm this is not a provisional patent claim.",
      "Prepare payment proofs and bank-highlighted transactions.",
      "If post-filing, mark the balance amount expected after verification."
    ]
  },
  {
    id: "pfesi",
    title: "PF / ESI Reimbursement",
    badge: "Jobs",
    source: "OPG section 4.5",
    amount: "Rs. 3,000 per employee per month for first two years, capped at Rs. 12 lakh/company",
    timeline: "Claim within 1 year from PF / ESI contribution",
    bestFor: "Startups creating new payroll jobs in the first 3 years of operation",
    answer:
      "If the startup is not older than 3 years and employees are on payroll, estimate up to Rs. 3,000 per eligible employee per month, within the Rs. 12 lakh company cap.",
    description:
      "GoK reimburses PF / ESI contributions for new jobs created. Employee data may be verified through PF / ESI departments. The employee should be on company payroll and the company should not be operating for more than 3 years on the date of application.",
    form: "https://docs.google.com/forms/d/1mtoL0qpWJiu0q9o3-gAjSjMUa62m0eePZgnGXHrfXPU/edit",
    docsName: "Annexure 1 PF-ESI & Notarised Affidavit",
    facts: {
      cap: "Rs. 3,000/employee/month; Rs. 12 lakh/company",
      window: "First 2 years of employment",
      claim: "Within 1 year from contribution"
    },
    formula: "Eligible = min(actual monthly employer contribution, Rs. 3,000) x employees x months, capped at remaining Rs. 12 lakh",
    fields: [
      numberField("companyAge", "Company operating age in years on application date", "Example: 2"),
      numberField("employees", "Eligible new payroll employees", "Example: 8"),
      numberField("months", "Months of PF / ESI contribution claimed", "Example: 12"),
      numberField("monthlyContribution", "Average employer contribution per employee per month", "Example: 2200"),
      numberField("claimedEarlier", "PF / ESI reimbursement already received", "Example: 0"),
      ynField("payroll", "Are all claimed employees on company payroll?", "", true)
    ],
    calculate(form) {
      const companyAge = val(form, "companyAge");
      const employees = val(form, "employees");
      const monthsRaw = val(form, "months");
      const contribution = val(form, "monthlyContribution");
      const claimedEarlier = val(form, "claimedEarlier");
      const blockers = [];
      const warnings = [];

      if (companyAge > 3) blockers.push("PF / ESI reimbursement is for companies not operating for more than 3 years on the date of application.");
      if (choice(form, "payroll") !== "yes") blockers.push("Claimed employees must be on the payroll of the company.");
      if (contribution >= 21000) blockers.push("OPG states employer contribution should be less than Rs. 21,000 per employee per month.");
      if (monthsRaw > 24) warnings.push("Only the first two years of employment are counted; months have been capped at 24.");

      const months = Math.min(monthsRaw, 24);
      const monthlyEligible = Math.min(contribution, 3000);
      const gross = monthlyEligible * employees * months;
      const remainingCap = Math.max(0, 1200000 - claimedEarlier);
      const eligible = blockers.length ? 0 : Math.min(gross, remainingCap);

      return {
        eligible,
        formula: "Per-employee monthly support is limited to Rs. 3,000 and company-level support is capped at Rs. 12 lakh.",
        breakdown: [
          ["Eligible monthly support per employee", money(monthlyEligible)],
          ["Months counted", `${months}`],
          ["Gross calculated support", money(gross)],
          ["Remaining company cap", money(remainingCap)],
          ["Estimated claim", money(eligible)]
        ],
        warnings,
        blockers
      };
    },
    checklist: [
      "Employment records for all new employees onboarded a year from date of application",
      "PF / ESI contribution receipts / challans for the claimed amount",
      "Bank statements highlighting PF / ESI transactions",
      "Relevant invoices and receipts, if any",
      "Notarised affidavit as per Annexure 10.2"
    ],
    cautions: [
      "Employee data may be verified through PF / ESI departments.",
      "Use only new jobs created and payroll-backed employee records."
    ],
    nextSteps: [
      "Prepare employee list with joining dates.",
      "Map challans to bank statement debits.",
      "Keep contribution months within the claim period."
    ]
  },
  {
    id: "internship",
    title: "Internship Support",
    badge: "Talent",
    source: "OPG section 4.8",
    amount: "Up to Rs. 5,000 per month per startup; max 3 interns; up to 6 months; 3 times/policy period",
    timeline: "Claim within 1 year after internship completion",
    bestFor: "Startups paying internship stipends and issuing completion certificates",
    answer:
      "For a completed eligible internship, estimate support conservatively as up to Rs. 5,000 per month per startup for up to 6 months.",
    description:
      "The applicant should mention number of interns, stipend, and activities conducted. Incentive release is based on interns successfully completing the internship. Interns should be between 18 and 35 and should not be receiving Yuva Nidhi stipend.",
    form: "https://docs.google.com/forms/d/1x37Tx3XgJL7wR7OaPlKoGUNVFutFlVIYdvHIfwkb_SI/edit",
    docsName: "Annexure 1 Internship & Notarised Affidavit",
    facts: {
      cap: "Up to Rs. 5,000/month/startup",
      window: "Up to 6 months; 3 times/policy period",
      claim: "Within 1 year after completion"
    },
    formula: "Eligible = min(total monthly stipend outflow, Rs. 5,000) x eligible months",
    fields: [
      numberField("interns", "Number of interns", "Example: 3"),
      numberField("months", "Internship duration in months", "Example: 6"),
      numberField("monthlyStipendOutflow", "Total stipend paid per month to all interns", "Example: 30000"),
      numberField("availedEarlier", "Times already availed during policy period", "Example: 0"),
      ynField("completed", "Have interns completed the internship?", "", true),
      ynField("ageValid", "Are all interns between 18 and 35 years?", "", true),
      ynField("yuvaNidhi", "Are any interns receiving Yuva Nidhi stipend?")
    ],
    calculate(form) {
      const interns = val(form, "interns");
      const monthsRaw = val(form, "months");
      const stipendOutflow = val(form, "monthlyStipendOutflow");
      const availedEarlier = val(form, "availedEarlier");
      const blockers = [];
      const warnings = [];

      if (choice(form, "completed") !== "yes") blockers.push("Incentive release is based on successful internship completion.");
      if (choice(form, "ageValid") !== "yes") blockers.push("Interns must be between 18 and 35 years.");
      if (choice(form, "yuvaNidhi") === "yes") blockers.push("Internship support will not be given to interns receiving stipend under Yuva Nidhi.");
      if (availedEarlier >= 3) blockers.push("Internship support can be availed only three times during the policy period.");
      if (interns > 3) warnings.push("Only maximum 3 interns are counted.");
      if (monthsRaw > 6) warnings.push("Internship duration counted for support is capped at 6 months.");

      const months = Math.min(monthsRaw, 6);
      const eligible = blockers.length ? 0 : Math.min(stipendOutflow, 5000) * months;

      return {
        eligible,
        formula: "Conservative OPG reading: Rs. 5,000 per month per startup, for up to 6 months and up to 3 interns.",
        breakdown: [
          ["Eligible interns counted", `${Math.min(interns, 3)} of max 3`],
          ["Eligible months counted", `${months} of max 6`],
          ["Monthly support cap", money(5000)],
          ["Estimated claim", money(eligible)]
        ],
        warnings: [
          "OPG wording says Rs. 5,000 per month per startup. If KITS interprets this per intern, support may differ.",
          ...warnings
        ],
        blockers
      };
    },
    checklist: [
      "Internship appointment letter",
      "Bank statements highlighting stipend payments",
      "Salary slips or stipend proof",
      "List of interns provided with internship opportunities",
      "Notarised affidavit for internship support"
    ],
    cautions: [
      "Certificate of completion should be issued after internship completion.",
      "Do not club this benefit with Yuva Nidhi stipend support."
    ],
    nextSteps: [
      "Prepare intern list with age, duration, and activity details.",
      "Keep stipend transfer proof for each month.",
      "Attach completion proof before claiming."
    ]
  },
  {
    id: "rnd",
    title: "R&D Project Grant",
    badge: "R&D",
    source: "OPG section 4.7",
    amount: "Up to 50% of total research project cost, capped at Rs. 1 crore; first 25 projects",
    timeline: "During policy period; evaluation, MoA, milestone-based disbursal",
    bestFor: "Triple Helix projects: startup + academia / research institution + industry partner",
    answer:
      "If the project has a proper Triple Helix consortium, Karnataka location alignment, budget, and no duplicate R&D funding, estimate up to 50% of project cost capped at Rs. 1 crore.",
    description:
      "R&D support is for technology development, product innovation, and process improvement. The project should be time-bound, typically 6-18 months, with objectives, methodology, milestones, expected outcomes, and budget breakdown. A KITS R&D sub-committee validates scope, methodology, cost, and feasibility.",
    form: "https://docs.google.com/forms/d/1Apu_aAqSY0tqpCrDv8EG1wl9cxc63MbJrRrde5tGYGM/edit",
    docsName: "Annexure 1 R&D & Notarised Affidavit",
    facts: {
      cap: "50% project cost; Rs. 1 crore",
      window: "Policy period; first 25 projects",
      claim: "MoA + milestone disbursal"
    },
    formula: "Eligible = min(50% of total research project cost, Rs. 1 crore)",
    fields: [
      numberField("projectCost", "Total R&D project cost", "Example: 18000000"),
      numberField("duration", "Project duration in months", "Example: 12"),
      numberField("otherGovtFunding", "Similar funding received for same project scope", "Example: 0"),
      selectField("consortium", "Triple Helix consortium ready?", [
        ["yes", "Yes - startup + academia/research + industry"],
        ["no", "No / not yet"]
      ]),
      ynField("allKarnataka", "Are all consortium partners based in Karnataka?", "", true),
      selectField("first25", "Likely within first 25 projects?", [
        ["yes", "Yes / confirmed"],
        ["unknown", "Not sure"],
        ["no", "No"]
      ])
    ],
    calculate(form) {
      const projectCost = val(form, "projectCost");
      const duration = val(form, "duration");
      const otherGovtFunding = val(form, "otherGovtFunding");
      const blockers = [];
      const warnings = [];

      if (choice(form, "consortium") !== "yes") blockers.push("Triple Helix consortium is required: startup, academic/research institution, and industry partner.");
      if (choice(form, "allKarnataka") !== "yes") blockers.push("OPG requires consortium partners to be based in Karnataka, with preference for Karnataka institutions.");
      if (otherGovtFunding > 0) blockers.push("The same project scope should not receive similar R&D funding from another state or central scheme.");
      if (choice(form, "first25") === "no") blockers.push("The OPG caps this support to the first 25 projects during the policy period.");
      if (choice(form, "first25") === "unknown") warnings.push("Confirm whether the project is within the first 25 supported projects.");
      if (duration && (duration < 6 || duration > 18)) warnings.push("OPG says project duration is typically 6-18 months; justify any deviation.");

      const base = Math.min(projectCost * 0.5, 10000000);
      const eligible = blockers.length ? 0 : base;

      return {
        eligible,
        formula: "Up to 50% of total project cost, capped at Rs. 1 crore, subject to technical evaluation and milestones.",
        breakdown: [
          ["50% of project cost", money(projectCost * 0.5)],
          ["Policy cap", money(10000000)],
          ["Estimated support", money(eligible)]
        ],
        warnings,
        blockers
      };
    },
    checklist: [
      "Detailed R&D proposal with objectives, methodology, milestones, outcomes, and budget",
      "Endorsement letters from incubators, industry associations, or academic heads, if applicable",
      "Relevant invoices and receipts, if applicable",
      "Bank statements highlighting expenditure",
      "Notarised affidavit as per Annexure 10.2"
    ],
    cautions: [
      "Disbursal happens through MoA and milestones.",
      "Sub-committee may ask for additional documents or technical validation."
    ],
    nextSteps: [
      "Prepare consortium roles and endorsement letters.",
      "Break budget into equipment, software, consumables, manpower, testing, infrastructure, and other costs.",
      "Define measurable milestones before applying."
    ]
  },
  {
    id: "cloud",
    title: "Cloud Storage Reimbursement",
    badge: "Cloud",
    source: "OPG section 4.6",
    amount: "40% reimbursement up to Rs. 1 lakh per year; available once during policy period",
    timeline: "During policy period; usage reporting may be required",
    bestFor: "Prototype, MVP, or early-scaling startups using cloud infrastructure",
    answer:
      "If your startup is within 5 years of incorporation and at prototype, MVP, or early scaling stage, estimate 40% of cloud expense up to Rs. 1 lakh.",
    description:
      "The policy supports cloud computing and storage expenses where cloud infrastructure is critical for product development, testing, or deployment. Similar benefits from other government schemes must be disclosed and not duplicated.",
    form: "https://docs.google.com/forms/d/1BP939XpAmXwCp2FP6Mr_V3yMcDry_8ULX5bsotRPItE/edit",
    docsName: "Annexure 1 Cloud Storage & Notarised Affidavit",
    facts: {
      cap: "40%; up to Rs. 1 lakh/year",
      window: "First 5 years of incorporation",
      claim: "Available once during policy period"
    },
    formula: "Eligible = min(40% of cloud expense, Rs. 1 lakh)",
    fields: [
      numberField("cloudExpense", "Cloud computing / storage expense", "Example: 180000"),
      numberField("years", "Years since incorporation", "Example: 3"),
      selectField("stage", "Startup stage", [
        ["prototype", "Prototype"],
        ["mvp", "MVP"],
        ["early-scaling", "Early scaling"],
        ["growth", "Growth / mature"]
      ]),
      ynField("similarBenefit", "Similar cloud benefit already received from another scheme?"),
      ynField("availedBefore", "Already availed cloud support under this policy?")
    ],
    calculate(form) {
      const cloudExpense = val(form, "cloudExpense");
      const years = val(form, "years");
      const stage = choice(form, "stage");
      const blockers = [];

      if (years > 5) blockers.push("Cloud reimbursement is for startups within the first five years of incorporation.");
      if (!["prototype", "mvp", "early-scaling"].includes(stage)) blockers.push("Eligible stage should be prototype, MVP, or early scaling.");
      if (choice(form, "similarBenefit") === "yes") blockers.push("Similar cloud benefits from another government scheme must not be duplicated.");
      if (choice(form, "availedBefore") === "yes") blockers.push("OPG states cloud storage support is available once during the policy period.");

      const eligible = blockers.length ? 0 : Math.min(cloudExpense * 0.4, 100000);

      return {
        eligible,
        formula: "40% reimbursement, subject to Rs. 1 lakh cap and first-five-years condition.",
        breakdown: [
          ["40% of cloud expense", money(cloudExpense * 0.4)],
          ["Policy cap", money(100000)],
          ["Estimated claim", money(eligible)]
        ],
        blockers
      };
    },
    checklist: [
      "Proof of monthly, quarterly, or annual payment toward cloud storage reimbursement",
      "Relevant invoices and receipts",
      "Bank statements highlighting cloud payments",
      "Notarised affidavit as per Annexure 10.2"
    ],
    cautions: [
      "Approved startups must submit usage reports if requested.",
      "Avoid duplicate cloud benefit claims with MeitY, Startup India, or other schemes."
    ],
    nextSteps: [
      "Download cloud invoices for the exact claim period.",
      "Highlight matching payment transactions in bank statements.",
      "Prepare a short note on cloud usage for product development or deployment."
    ]
  },
  {
    id: "quality",
    title: "Quality Certification Cost",
    badge: "Quality",
    source: "OPG section 4.4",
    amount: "50% reimbursement up to Rs. 6 lakh for maximum 5 industry standard certifications",
    timeline: "Claim within 1 year after applying",
    bestFor: "Startups getting products or services certified under industry standards",
    answer:
      "For an eligible industry standard certificate, estimate 50% of certification cost within the remaining Rs. 6 lakh and 5-certification cap.",
    description:
      "The policy reimburses industry standard quality certifications such as CE, ISO, CMMi, SA, and similar certifications. The Approval Committee may decide eligible certifications case-by-case.",
    form: "https://docs.google.com/forms/d/1YJfpRmsqRQLwu8hwqL5wNFFB8z3l9rUaonzc-8k8Le0/edit",
    docsName: "Annexure 1 Quality & Notarised Affidavit",
    facts: {
      cap: "50%; up to Rs. 6 lakh",
      window: "Policy period",
      claim: "Within 1 year after applying"
    },
    formula: "Eligible = min(50% of certification cost, remaining Rs. 6 lakh cap)",
    fields: [
      numberField("certificationCost", "Certification fee / cost paid", "Example: 750000"),
      numberField("certifications", "Number of certifications already claimed including this one", "Example: 1"),
      numberField("claimedEarlier", "Quality reimbursement already received", "Example: 0"),
      numberField("monthsSinceApply", "Months since applying for certification", "Example: 4"),
      ynField("hasCertificate", "Do you have the certificate copy?", "", true)
    ],
    calculate(form) {
      const cost = val(form, "certificationCost");
      const certifications = val(form, "certifications");
      const claimedEarlier = val(form, "claimedEarlier");
      const monthsSinceApply = val(form, "monthsSinceApply");
      const blockers = [];

      if (certifications > 5) blockers.push("Maximum 5 industry standard quality certifications are supported.");
      if (monthsSinceApply > 12) blockers.push("The applicant should submit the claim within one year after applying.");
      if (choice(form, "hasCertificate") !== "yes") blockers.push("A self-attested copy of the Industry Standard Quality Certificate is mandatory.");

      const remainingCap = Math.max(0, 600000 - claimedEarlier);
      const eligible = blockers.length ? 0 : Math.min(cost * 0.5, remainingCap);

      return {
        eligible,
        formula: "50% of quality certification cost, within overall Rs. 6 lakh and 5-certification limit.",
        breakdown: [
          ["50% of certification cost", money(cost * 0.5)],
          ["Remaining policy cap", money(remainingCap)],
          ["Estimated claim", money(eligible)]
        ],
        blockers
      };
    },
    checklist: [
      "Notarised affidavit as per Annexure 10.2",
      "Self-attested copy of the Industry Standard Quality Certificate",
      "Relevant invoices and receipts",
      "Bank statements highlighting certification expenditure",
      "Quality certification cost reimbursement filing statement as per Annexure 9.4"
    ],
    cautions: [
      "Certification eligibility may be decided case-by-case.",
      "Invoice, receipt, certificate, and bank payment should clearly match."
    ],
    nextSteps: [
      "Keep certificate copy, invoice, receipt, and payment proof together.",
      "Prepare Annexure 9.4 statement.",
      "Submit before the claim window expires."
    ]
  },
  {
    id: "global",
    title: "Global Karnataka / Marketing",
    badge: "Market",
    source: "OPG section 4.3",
    amount: "International events: 40% reimbursement up to Rs. 5 lakh/year; state-supported exhibiting: 50% upfront",
    timeline: "Claim post-event within 6 months of return from trip",
    bestFor: "International conferences, trade shows, and state-supported exhibiting",
    answer:
      "For international events, estimate 40% of eligible event cost within the Rs. 5 lakh annual cap. For state-supported exhibiting, estimate 50% of exhibiting cost upfront.",
    description:
      "The OPG names this incentive Global Karnataka. The circulated application form is titled Marketing Cost. Eligible international support includes trade show participation and related travel expenses. Travel reimbursement is limited to economy air travel by shortest route, visa charges, and DA up to USD 100/day per startup for maximum 7 days.",
    form: "https://docs.google.com/forms/d/1UN7Z0TiK6iN-FHlI96sWNiUokKw0oCAHNnLM2nnNTj8/edit",
    docsName: "Annexure 1 Marketing Cost & Notarised Affidavit",
    facts: {
      cap: "40%; Rs. 5 lakh/year",
      window: "Within 6 months of return",
      claim: "Max 2 employees; up to 2 international events/year"
    },
    formula: "International = min(40% of eligible event cost, Rs. 5 lakh). State-supported exhibiting = 50% of exhibiting cost upfront.",
    fields: [
      selectField("mode", "Claim type", [
        ["international", "International event / trade show"],
        ["state", "State-supported exhibiting upfront support"]
      ]),
      numberField("eventCost", "Registration / exhibiting cost", "Example: 300000"),
      numberField("travelVisa", "Economy airfare and visa charges", "Example: 180000"),
      numberField("daDays", "Eligible DA days, max 7", "Example: 5"),
      numberField("usdRate", "USD to INR rate for DA", "Example: 83"),
      numberField("travelers", "Employees travelling", "Example: 2"),
      numberField("eventsThisYear", "International events already claimed this year", "Example: 0"),
      numberField("monthsSinceReturn", "Months since return from trip", "Example: 2")
    ],
    calculate(form) {
      const mode = choice(form, "mode");
      const eventCost = val(form, "eventCost");
      const travelVisa = val(form, "travelVisa");
      const daDaysRaw = val(form, "daDays");
      const usdRate = val(form, "usdRate") || 83;
      const travelers = val(form, "travelers");
      const eventsThisYear = val(form, "eventsThisYear");
      const monthsSinceReturn = val(form, "monthsSinceReturn");
      const blockers = [];
      const warnings = [];

      if (mode === "international") {
        if (eventsThisYear >= 2) blockers.push("A maximum of 2 international events per year can be reimbursed.");
        if (monthsSinceReturn > 6) blockers.push("Global Karnataka claims should be made within 6 months of return from the trip.");
        if (travelers > 2) warnings.push("A maximum of 2 employees per startup/applicant are entitled for reimbursement.");
        if (daDaysRaw > 7) warnings.push("DA is counted for maximum 7 days, including event days and 1 day onward / 1 day return.");
      }

      if (mode === "state") {
        const eligible = blockers.length ? 0 : eventCost * 0.5;
        return {
          eligible,
          formula: "State-supported event exhibiting support is 50% of exhibiting cost upfront.",
          breakdown: [
            ["Exhibiting cost", money(eventCost)],
            ["50% upfront support", money(eligible)]
          ],
          warnings,
          blockers
        };
      }

      const da = clamp(daDaysRaw, 0, 7) * 100 * usdRate;
      const eligibleCost = eventCost + travelVisa + da;
      const eligible = blockers.length ? 0 : Math.min(eligibleCost * 0.4, 500000);

      return {
        eligible,
        formula: "40% of eligible international event cost, subject to Rs. 5 lakh annual cap.",
        breakdown: [
          ["Registration / exhibiting cost", money(eventCost)],
          ["Economy airfare and visa", money(travelVisa)],
          ["DA at USD 100/day, max 7 days", money(da)],
          ["40% of eligible cost", money(eligibleCost * 0.4)],
          ["Estimated claim", money(eligible)]
        ],
        warnings,
        blockers
      };
    },
    checklist: [
      "Confirmation of registration as delegate / exhibitor and receipt of registration fee",
      "Event report with detailed outcomes and photos of startup participation",
      "Hotel bills, air tickets, boarding pass sealed and stamped by airport security",
      "First and last page of traveller passport and stamped visa",
      "Bank statements highlighting expenditure",
      "Notarised affidavit as per Annexure 10.2",
      "Global Karnataka filing cost statement as per Annexure 9.3"
    ],
    cautions: [
      "Journey days are not counted for TA/DA beyond the OPG limit.",
      "DA includes lodging, food, and intra-city commutes."
    ],
    nextSteps: [
      "Prepare the event outcome report with photos.",
      "Keep boarding pass, visa, passport pages, hotel bills, and air tickets together.",
      "Submit within 6 months of return."
    ]
  }
];

function createCard(item) {
  const checklist = item.checklist.map((doc) => `<li>${escapeHtml(doc)}</li>`).join("");
  const cautions = item.cautions.map((doc) => `<li>${escapeHtml(doc)}</li>`).join("");
  const nextSteps = item.nextSteps.map((doc) => `<li>${escapeHtml(doc)}</li>`).join("");
  const textIndex = [
    item.title,
    item.badge,
    item.amount,
    item.timeline,
    item.bestFor,
    item.docsName,
    item.description,
    item.answer,
    item.formula,
    item.checklist.join(" "),
    item.cautions.join(" ")
  ]
    .join(" ")
    .toLowerCase();

  return `
    <details class="card" data-search="${escapeHtml(textIndex)}">
      <summary>
        <div class="card-title">
          <h3>${escapeHtml(item.title)}</h3>
          <span class="badge">${escapeHtml(item.badge)}</span>
        </div>
        <p>${escapeHtml(item.bestFor)}</p>
        <div class="meta">
          <span>${escapeHtml(item.amount)}</span>
          <span>${escapeHtml(item.timeline)}</span>
        </div>
      </summary>
      <div class="card-body">
        <div class="answer-note">
          <strong>Founder answer</strong>
          <span>${escapeHtml(item.answer)}</span>
        </div>
        <div class="policy-note">
          <strong>${escapeHtml(item.source)}</strong>
          <span>${escapeHtml(item.description)}</span>
        </div>
        <h4>Formula used</h4>
        <p>${escapeHtml(item.formula)}</p>
        <h4>Documents to keep ready</h4>
        <ul>${checklist}</ul>
        <h4>Watch-outs</h4>
        <ul>${cautions}</ul>
        <h4>Next action</h4>
        <ul>${nextSteps}</ul>
        <div class="card-actions">
          <a href="${item.form}">Open Application Form</a>
          <a class="secondary-link" href="${commonFolder}">${escapeHtml(item.docsName)}</a>
        </div>
      </div>
    </details>
  `;
}

function renderCards() {
  document.getElementById("incentiveCards").innerHTML = incentives.map(createCard).join("");
}

function wireSearch() {
  const input = document.getElementById("searchInput");
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    document.querySelectorAll(".card").forEach((card) => {
      const match = card.dataset.search.includes(query);
      card.hidden = !match;
      if (query && match) card.open = true;
      if (!query) card.open = false;
    });
  });
}

function renderCalculatorOptions() {
  const select = document.getElementById("calculatorSelect");
  select.innerHTML = incentives
    .map((item) => `<option value="${item.id}">${escapeHtml(item.title)}</option>`)
    .join("");
}

function renderField(field) {
  const help = field.help ? `<small>${escapeHtml(field.help)}</small>` : "";
  if (field.type === "select") {
    const options = field.options
      .map(([value, label]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`)
      .join("");
    return `
      <label>
        ${escapeHtml(field.label)}
        <select name="${escapeHtml(field.name)}">${options}</select>
        ${help}
      </label>
    `;
  }

  return `
    <label>
      ${escapeHtml(field.label)}
      <input type="number" inputmode="decimal" min="0" name="${escapeHtml(field.name)}" placeholder="${escapeHtml(field.placeholder)}">
      ${help}
    </label>
  `;
}

function showFacts(item) {
  const facts = [
    ["Cap", item.facts.cap],
    ["Window", item.facts.window],
    ["Claim rule", item.facts.claim]
  ];
  document.getElementById("calcFacts").innerHTML = facts
    .map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`)
    .join("");
}

function showBreakdown(rows, warnings = [], blockers = []) {
  const breakdown = document.getElementById("claimBreakdown");
  const rowHtml = rows
    .map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`)
    .join("");
  const blockerHtml = blockers.length
    ? `<div class="calc-blockers">${blockers.map((warning) => `<p>${escapeHtml(warning)}</p>`).join("")}</div>`
    : "";
  const warningHtml = warnings.length
    ? `<div class="calc-warnings">${warnings.map((warning) => `<p>${escapeHtml(warning)}</p>`).join("")}</div>`
    : "";
  breakdown.innerHTML = rowHtml + blockerHtml + warningHtml;
}

function calculateSelected() {
  const selectedId = document.getElementById("calculatorSelect").value;
  const incentive = incentives.find((item) => item.id === selectedId);
  const form = new FormData(document.getElementById("calcForm"));
  const result = incentive.calculate(form);
  const blockers = result.blockers || [];

  document.getElementById("claimAmount").textContent = money(blockers.length ? 0 : result.eligible);
  document.getElementById("claimFormula").textContent = blockers.length
    ? "Resolve the blocker(s) below before applying. The amount is shown as Rs. 0 until the policy gate is cleared."
    : result.formula;
  showBreakdown(result.breakdown, result.warnings || [], blockers);
}

function renderCalculator() {
  const selectedId = document.getElementById("calculatorSelect").value;
  const incentive = incentives.find((item) => item.id === selectedId);

  document.getElementById("calcSource").textContent = incentive.source;
  document.getElementById("calcTitle").textContent = incentive.title;
  document.getElementById("calcBadge").textContent = incentive.badge;
  document.getElementById("calcDescription").textContent = incentive.description;
  document.getElementById("calcApplyLink").href = incentive.form;
  document.getElementById("calcDocsLink").href = commonFolder;
  showFacts(incentive);

  document.getElementById("calculatorFields").innerHTML = `
    <form id="calcForm" class="calc-form">
      ${incentive.fields.map(renderField).join("")}
    </form>
  `;

  document.getElementById("calcForm").addEventListener("input", calculateSelected);
  document.getElementById("calcForm").addEventListener("change", calculateSelected);
  calculateSelected();
}

function wireCalculator() {
  renderCalculatorOptions();
  const select = document.getElementById("calculatorSelect");
  select.addEventListener("change", renderCalculator);
  renderCalculator();
}

function wireChecker() {
  const form = document.getElementById("eligibilityForm");
  const result = document.getElementById("eligibilityResult");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    result.className = "result-box";

    if (data.registered !== "yes") {
      result.classList.add("warning");
      result.innerHTML =
        `First step: complete Startup Karnataka / KITS registration. Use the registration link above, then return to calculate. If registration itself is blocked, log it in the <a href="${trackerForm}">tracker</a>.`;
      return;
    }

    if (data.karnataka !== "yes" || data.age === "10plus" || data.turnover === "yes") {
      result.classList.add("warning");
      result.innerHTML =
        "Base eligibility may not be satisfied under the OPG. Verify with the support team before spending time on documents.";
      return;
    }

    if (data.duplicate === "yes") {
      result.classList.add("warning");
      result.innerHTML =
        "Possible duplicate benefit risk. Disclose prior support and confirm eligibility before applying for the same expense again.";
      return;
    }

    result.classList.add("success");
    result.innerHTML =
      "Looks ready for a pre-check. Use the calculator, prepare the documents shown in the selected incentive card, apply through the correct form, and then update the tracker.";
  });
}

renderCards();
wireSearch();
wireCalculator();
wireChecker();

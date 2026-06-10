// sampleData.js
const knowledgeDocs = [
  {
    title: "Company Remote‑Work Policy",
    content:
      "All employees may work remotely up to 3 days per week. " +
      "Core collaboration hours are 10:00‑15:00 in the employee's local timezone. " +
      "Equipment stipend of $500 is available for home‑office setup."
  },
  {
    title: "Expense Reimbursement Guidelines",
    content:
      "Submit receipts within 30 days via the Confluence expense form. " +
      "Meals are capped at $75 per day, flights at economy class, and hotels at $200/night. " +
      "Approvals require manager sign‑off."
  },
  {
    title: "Internal IT Support SLA",
    content:
      "Tier‑1 issues (password reset, software install) are resolved within 4 hours. " +
      "Tier‑2 issues (network connectivity, VPN) within 1 business day. " +
      "Tier‑3 issues (server outages, security incidents) within 4 business hours."
  }
];

const employees = [
  {
    name: "Ada Lovelace",
    role: "Lead AI Engineer",
    department: "Research",
    bio:
      "Ada specializes in large‑language‑model fine‑tuning and has authored 12 papers on transformer efficiency.",
    salary: 180000
  },
  {
    name: "Alan Turing",
    role: "Security Architect",
    department: "Infrastructure",
    bio:
      "Alan designs zero‑trust networking frameworks and leads our SOC‑2 compliance efforts.",
    salary: 150000
  },
  {
    name: "Grace Hopper",
    role: "Product Manager",
    department: "Platform",
    bio:
      "Grace drives the roadmap for our developer‑tools suite, focusing on CI/CD integration and observability. expert in Node js and cloud‑native architectures.",
    salary: 160000
  }
];

// ---- Department records ----
const departments = [
  {
    name: "Research",
    budget: 500000
  },
  {
    name: "Infrastructure",
    budget: 750000
  },
  {
    name: "Platform",
    budget: 600000
  }
];

module.exports = { knowledgeDocs, employees, departments };
export const BRANCHES = ["COMP", "IT", "ENTC", "MECH", "ELE", "CIVIL"];

export const OFFER_TYPES = [
  { value: "FULLTIME", label: "Full time" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "PPO", label: "PPO" },
];

// Some saved jobs use a branch that is not in our list, such as CHEM
export const branchOptions = ({ extraBranches = [] }) => [...BRANCHES, ...extraBranches];

export const EMPTY_COMPANY = { name: "", email: "", locations: "", overview: "" };

export const EMPTY_JOB = {
  jobRole: "",
  salary: "",
  description: "",
  visitDate: "",
  offerTypes: [],
  hasBond: false,
  bondMonths: "",
  branches: [],
  cgpa: "",
  tenth: "",
  twelth: "",
  activeBacklogs: "0",
  passiveBacklogs: "0",
  yearDownAllowed: false,
};

// Split on commas only, so "New Delhi" stays one place
export const parseLocations = (text) =>
  text
    .split(",")
    .map((place) => place.trim())
    .filter(Boolean);

const pad = (n) => String(n).padStart(2, "0");
const toDateInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => toDateInput(new Date());

// A date input gives "YYYY-MM-DD"; read it as a local date, not UTC
export const toLocalDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const outside = (value, min, max) =>
  value !== "" && !(Number(value) >= min && Number(value) <= max);
const notWhole = (value) => !/^\d+$/.test(String(value).trim());

export const withoutErrors = (errors, changes) =>
  Object.fromEntries(Object.entries(errors).filter(([name]) => !(name in changes)));

// Both return { fieldName: message } in the order the fields appear on the page
export function validate({ mode, companyId, company, job }) {
  const errors = {};

  if (mode === "existing") {
    if (!companyId) errors.companyId = "Choose a company.";
  } else {
    if (!company.name.trim()) errors.name = "Enter the company name.";
    if (!/^\S+@\S+\.\S+$/.test(company.email.trim()))
      errors.email = "Enter a valid email address.";
    if (!parseLocations(company.locations).length)
      errors.locations = "Enter at least one location.";
    if (!company.overview.trim()) errors.overview = "Describe the company.";
  }

  return { ...errors, ...validateJob(job) };
}

// savedDate: the date already on the job, which may be in the past
export function validateJob(job, savedDate) {
  const errors = {};

  if (!job.jobRole.trim()) errors.jobRole = "Enter the job role.";
  if (!(Number(job.salary) > 0)) errors.salary = "Enter the salary in LPA, for example 12.";
  else if (Number(job.salary) > 500)
    errors.salary = "Enter the salary in LPA, not rupees. 12 means ₹12 lakh a year.";
  if (!job.visitDate) errors.visitDate = "Choose the date of visit.";
  else if (job.visitDate !== savedDate && job.visitDate < today()) errors.visitDate = "This date has already passed.";
  if (!job.offerTypes.length) errors.offerTypes = "Choose at least one offer type.";
  if (job.hasBond && (notWhole(job.bondMonths) || Number(job.bondMonths) < 1))
    errors.bondMonths = "Enter the bond length in months.";
  if (!job.description.trim()) errors.description = "Describe the job.";

  if (!job.branches.length) errors.branches = "Choose at least one branch.";
  if (outside(job.cgpa, 0, 10)) errors.cgpa = "Enter 0 to 10.";
  if (outside(job.tenth, 0, 100)) errors.tenth = "Enter 0 to 100.";
  if (outside(job.twelth, 0, 100)) errors.twelth = "Enter 0 to 100.";
  if (notWhole(job.activeBacklogs)) errors.activeBacklogs = "Enter 0 or more.";
  if (notWhole(job.passiveBacklogs)) errors.passiveBacklogs = "Enter 0 or more.";

  return errors;
}

export const toCompanyPayload = (company) => ({
  name: company.name.trim(),
  email: company.email.trim(),
  overview: company.overview.trim(),
  jobLocation: parseLocations(company.locations),
});

export const toJobPayload = (job, companyId) => ({
  company: companyId,
  jobRole: job.jobRole.trim(),
  compensation: Number(job.salary),
  jobDescription: job.description.trim(),
  testDay: toLocalDate(job.visitDate),
  offerType: OFFER_TYPES.map((type) => type.value)
    .filter((value) => job.offerTypes.includes(value))
    .join(" "),
  bondDurationMonths: job.hasBond ? Number(job.bondMonths) : 0,
  eligibility: {
    branchesAllowed: branchOptions(job).filter((branch) => job.branches.includes(branch)),
    cgpa: Number(job.cgpa),
    tenth: Number(job.tenth),
    twelth: Number(job.twelth),
    activeBacklogsAllowed: Number(job.activeBacklogs),
    passiveBacklogsAllowed: Number(job.passiveBacklogs),
    yeardownAllowed: job.yearDownAllowed,
  },
});

// The reverse of toJobPayload: a job from the API as form values
export const fromJob = (job) => {
  const rules = job.eligibility || {};
  const cutoff = (value) => (value ? String(value) : "");
  const branches = rules.branchesAllowed || [];
  return {
    jobRole: job.jobRole || "",
    salary: String(job.compensation ?? ""),
    description: job.jobDescription || "",
    visitDate: job.testDay ? toDateInput(new Date(job.testDay)) : "",
    offerTypes: (job.offerType || "").split(" ").filter(Boolean),
    hasBond: job.bondDurationMonths > 0,
    bondMonths: cutoff(job.bondDurationMonths),
    branches,
    extraBranches: branches.filter((branch) => !BRANCHES.includes(branch)),
    cgpa: cutoff(rules.cgpa),
    tenth: cutoff(rules.tenth),
    twelth: cutoff(rules.twelth),
    activeBacklogs: String(rules.activeBacklogsAllowed ?? 0),
    passiveBacklogs: String(rules.passiveBacklogsAllowed ?? 0),
    yearDownAllowed: Boolean(rules.yeardownAllowed),
  };
};

// "FULLTIME PPO" as the labels of those offer types
export const offerLabel = (offerType = "") =>
  OFFER_TYPES.filter(({ value }) => offerType.split(" ").includes(value))
    .map(({ label }) => label)
    .join(", ");

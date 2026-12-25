import React from "react";
import moment from "moment";
import getCompanyLogo from "../utils/companyLogos";
import { branchOptions, OFFER_TYPES, toLocalDate } from "../Pages/AdminLayout/jobForm";

const cutoff = (value, unit = "") =>
  Number(value) > 0 ? `${value}${unit} or above` : "No cutoff";

export default function JobPreview({ companyName, company, locations, job }) {
  const offers = OFFER_TYPES.filter((type) => job.offerTypes.includes(type.value));
  const branches = branchOptions(job).filter((branch) => job.branches.includes(branch));

  const facts = [
    ["Salary", Number(job.salary) > 0 && `${job.salary} LPA`],
    ["Date of visit", job.visitDate && moment(toLocalDate(job.visitDate)).format("D MMMM YYYY")],
    ["Location", locations.join(", ")],
    ["Offer", offers.map((type) => type.label).join(", ")],
    ["Bond", job.hasBond ? Number(job.bondMonths) > 0 && `${job.bondMonths} months` : "No bond"],
  ];
  const rules = [
    ["Branches", branches.join(", ")],
    ["CGPA", cutoff(job.cgpa)],
    ["10th", cutoff(job.tenth, "%")],
    ["12th", cutoff(job.twelth, "%")],
    ["Active backlogs", `Up to ${job.activeBacklogs || 0}`],
    ["Passive backlogs", `Up to ${job.passiveBacklogs || 0}`],
    ["Year down", job.yearDownAllowed ? "Allowed" : "Not allowed"],
  ];

  const list = (rows) => (
    <dl>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || <span className="is-missing">Not set</span>}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <aside className="job-preview" aria-label="Job summary">
      <header>
        <img src={getCompanyLogo(company?.logo ? company : companyName)} alt="" />
        <div>
          <h2>{job.jobRole.trim() || "Job role"}</h2>
          <p>{companyName.trim() || "Company"}</p>
        </div>
      </header>
      {list(facts)}
      <h3>Who can apply</h3>
      {list(rules)}
    </aside>
  );
}

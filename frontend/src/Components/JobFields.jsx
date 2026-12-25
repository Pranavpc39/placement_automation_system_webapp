import React from "react";
import FormField, { ChoiceGroup } from "./FormField";
import { OFFER_TYPES, branchOptions } from "../Pages/AdminLayout/jobForm";

const number = (min, max, step = 1) => ({ type: "number", min, max, step });

// The job and eligibility parts of the form, used to post a job and to edit one.
// onChange receives only the fields that changed.
export default function JobFields({ job, errors, onChange, minDate }) {
  const branches = branchOptions(job);
  const allBranches = job.branches.length === branches.length;

  const onInput = ({ target }) => onChange({ [target.name]: target.value });
  const toggleIn = (key) => (value) =>
    onChange({
      [key]: job[key].includes(value)
        ? job[key].filter((item) => item !== value)
        : [...job[key], value],
    });
  const jobField = (name, label, props, input = {}) => (
    <FormField name={name} label={label} error={errors[name]} {...props}>
      <input type="text" value={job[name]} onChange={onInput} {...input} />
    </FormField>
  );

  return (
    <>
      <section className="form-card" aria-labelledby="job-title">
        <h2 id="job-title">Job</h2>
        <div className="form-grid">
          {jobField("jobRole", "Job role")}
          {jobField("salary", "Salary (LPA)", {}, number(0, 500, "any"))}
          {jobField("visitDate", "Date of visit", {}, { type: "date", min: minDate })}
          <ChoiceGroup
            name="offerTypes"
            label="Offer type"
            options={OFFER_TYPES}
            selected={job.offerTypes}
            onToggle={toggleIn("offerTypes")}
            error={errors.offerTypes}
          />
          <div className="form-bond is-wide">
            <label className="form-toggle">
              <input
                type="checkbox"
                checked={job.hasBond}
                onChange={({ target }) => onChange({ hasBond: target.checked })}
              />
              This job has a bond
            </label>
            {job.hasBond && jobField("bondMonths", "Bond length (months)", {}, number(1))}
          </div>
          <FormField name="description" label="Job description" error={errors.description} wide>
            <textarea rows={5} value={job.description} onChange={onInput} />
          </FormField>
        </div>
      </section>

      <section className="form-card" aria-labelledby="eligibility-title">
        <h2 id="eligibility-title">Who can apply</h2>
        <div className="form-grid is-thirds">
          <ChoiceGroup
            name="branches"
            label="Branches"
            options={branches.map((branch) => ({ value: branch, label: branch }))}
            selected={job.branches}
            onToggle={toggleIn("branches")}
            error={errors.branches}
          >
            <button
              type="button"
              className="form-all"
              onClick={() => onChange({ branches: allBranches ? [] : branches })}
            >
              {allBranches ? "Clear all" : "Select all"}
            </button>
          </ChoiceGroup>
          {jobField("cgpa", "Minimum CGPA", { optional: true }, number(0, 10, "any"))}
          {jobField("tenth", "Minimum 10th %", { optional: true }, number(0, 100, "any"))}
          {jobField("twelth", "Minimum 12th %", { optional: true }, number(0, 100, "any"))}
          {jobField("activeBacklogs", "Active backlogs allowed", {}, number(0))}
          {jobField("passiveBacklogs", "Passive backlogs allowed", {}, number(0))}
          <label className="form-toggle is-wide">
            <input
              type="checkbox"
              checked={job.yearDownAllowed}
              onChange={({ target }) => onChange({ yearDownAllowed: target.checked })}
            />
            Students with a year down can apply
          </label>
        </div>
      </section>
    </>
  );
}

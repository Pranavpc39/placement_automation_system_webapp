import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../../utils/useApi";
import FormField from "../../Components/FormField";
import JobFields from "../../Components/JobFields";
import JobPreview from "../../Components/JobPreview";
import {
  EMPTY_COMPANY,
  EMPTY_JOB,
  parseLocations,
  toCompanyPayload,
  toJobPayload,
  today,
  validate,
  withoutErrors,
} from "./jobForm";
import "./AdminForms.css";

const describeError = (err) => {
  if (err.response?.status === 401)
    return "Your session has expired. Log out and sign in again.";
  if (/E11000|already registered/.test(err.response?.data?.message))
    return "A company with this email is already registered. Choose it under Existing company, or use another email.";
  return "Could not post the job. Check your connection and try again.";
};

export default function JobPostingAdmin() {
  const api = useApi();

  const [companies, setCompanies] = useState([]);
  const [companiesError, setCompaniesError] = useState(false);
  const [mode, setMode] = useState("existing");
  const [companyId, setCompanyId] = useState("");
  const [company, setCompany] = useState(EMPTY_COMPANY);
  const [job, setJob] = useState(EMPTY_JOB);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [posted, setPosted] = useState(null);

  const loadCompanies = useCallback(async () => {
    try {
      const { data } = await api.get("/api/companies");
      setCompanies(data);
      setCompaniesError(false);
    } catch (err) {
      setCompaniesError(true);
    }
  }, [api]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const selected = companies.find((c) => c._id === companyId);
  const companyName = mode === "existing" ? selected?.name || "" : company.name;
  const locations =
    mode === "existing" ? selected?.jobLocation || [] : parseLocations(company.locations);

  const clearError = (name) =>
    setErrors(({ [name]: _removed, ...rest }) => rest);
  const onCompanyChange = ({ target }) => {
    setCompany((prev) => ({ ...prev, [target.name]: target.value }));
    clearError(target.name);
  };
  const changeJob = (changes) => {
    setJob((prev) => ({ ...prev, ...changes }));
    setErrors((prev) => withoutErrors(prev, changes));
  };
  const changeMode = (next) => {
    setMode(next);
    setErrors({});
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate({ mode, companyId, company, job });
    setErrors(found);
    setSubmitError("");
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      let id = companyId;
      if (mode === "new") {
        const payload = toCompanyPayload(company);
        ({ data: id } = await api.post("/api/companies", payload));
        // Switch to the saved company now, so that trying again after a failed
        // job does not register it twice
        setCompanies((prev) => [...prev, { _id: id, ...payload }]);
        setCompanyId(id);
        setMode("existing");
        setCompany(EMPTY_COMPANY);
      }
      await api.post("/api/jobs", toJobPayload(job, id));
      setPosted({ jobRole: job.jobRole.trim(), companyName: companyName.trim() });
      setJob(EMPTY_JOB);
      window.scrollTo(0, 0);
    } catch (err) {
      setSubmitError(describeError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (posted) {
    return (
      <div className="form-page">
        <h1>Job Posting</h1>
        <div className="form-done" role="status">
          <h2>
            {posted.jobRole} at {posted.companyName} is posted
          </h2>
          <p>Students can see it in their company list now.</p>
          <div>
            <button type="button" className="btn-main" onClick={() => setPosted(null)}>
              Post another job for {posted.companyName}
            </button>
            <Link className="btn-plain" to="/admin/jobdetailsedit">
              See all jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <h1>Job Posting</h1>
      <div className="form-layout">
        <form onSubmit={handleSubmit} noValidate>
          <section className="form-card" aria-labelledby="company-title">
            <h2 id="company-title">Company</h2>
            <div className="form-switch" role="group" aria-label="Which company">
              <button
                type="button"
                aria-pressed={mode === "existing"}
                onClick={() => changeMode("existing")}
              >
                Existing company
              </button>
              <button
                type="button"
                aria-pressed={mode === "new"}
                onClick={() => changeMode("new")}
              >
                New company
              </button>
            </div>

            {mode === "existing" ? (
              <div className="form-grid">
                <FormField name="companyId" label="Company" error={errors.companyId} wide>
                  <select
                    value={companyId}
                    onChange={({ target }) => {
                      setCompanyId(target.value);
                      clearError("companyId");
                    }}
                  >
                    <option value="">Choose a company</option>
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </FormField>
                {companiesError && (
                  <p className="form-error is-wide" role="alert">
                    Could not load companies.{" "}
                    <button type="button" onClick={loadCompanies}>
                      Try again
                    </button>
                  </p>
                )}
                {selected && (
                  <p className="form-company is-wide">
                    <strong>
                      {selected.email}
                      {locations.length > 0 && `, ${locations.join(", ")}`}
                    </strong>
                    {selected.overview}
                  </p>
                )}
              </div>
            ) : (
              <div className="form-grid">
                <FormField name="name" label="Company name" error={errors.name}>
                  <input type="text" value={company.name} onChange={onCompanyChange} />
                </FormField>
                <FormField name="email" label="Contact email" error={errors.email}>
                  <input type="email" value={company.email} onChange={onCompanyChange} />
                </FormField>
                <FormField
                  name="locations"
                  label="Job locations"
                  hint="Separate places with commas, for example Pune, New Delhi"
                  error={errors.locations}
                  wide
                >
                  <input type="text" value={company.locations} onChange={onCompanyChange} />
                </FormField>
                <FormField name="overview" label="About the company" error={errors.overview} wide>
                  <textarea rows={3} value={company.overview} onChange={onCompanyChange} />
                </FormField>
              </div>
            )}
          </section>

          <JobFields job={job} errors={errors} onChange={changeJob} minDate={today()} />

          {submitError && (
            <p className="form-alert" role="alert">
              {submitError}
            </p>
          )}
          <button type="submit" className="btn-main" disabled={submitting}>
            {submitting ? "Posting…" : "Post job"}
          </button>
        </form>

        <JobPreview
          companyName={companyName}
          company={mode === "existing" ? selected : null}
          locations={locations}
          job={job}
        />
      </div>
    </div>
  );
}

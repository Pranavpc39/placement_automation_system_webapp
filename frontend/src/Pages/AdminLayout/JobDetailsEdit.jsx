import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import ChevronRight from "@mui/icons-material/ChevronRight";
import useApi from "../../utils/useApi";
import getCompanyLogo from "../../utils/companyLogos";
import { offerLabel } from "./jobForm";
import "../../Components/Grid/AdminTable.css";
import "./AdminForms.css";
import "./Jobs.css";

const isUpcoming = (job) => moment(job.testDay).isSameOrAfter(moment(), "day");
const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "upcoming", label: "Upcoming", test: isUpcoming },
  { key: "past", label: "Past", test: (job) => !isUpcoming(job) },
];

const searchText = (job) =>
  [job.company?.name, job.jobRole, offerLabel(job.offerType), ...(job.eligibility?.branchesAllowed || [])]
    .join(" ")
    .toLowerCase();

export default function JobDetailsEdit() {
  const api = useApi();
  const [jobs, setJobs] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filterKey, setFilterKey] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await api.get("/api/jobs");
      setJobs(data.sort((a, b) => new Date(b.testDay) - new Date(a.testDay)));
    } catch (err) {
      setFailed(true);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return (jobs || [])
      .filter(FILTERS.find(({ key }) => key === filterKey).test)
      .filter((job) => words.every((word) => searchText(job).includes(word)));
  }, [jobs, filterKey, search]);

  return (
    <div className="form-page">
      <div className="jobs-title">
        <h1>Edit Job Details</h1>
        <Link className="btn-main" to="/admin/job-posting">
          Post a job
        </Link>
      </div>

      {failed && (
        <p className="form-alert" role="alert">
          Could not load the jobs.{" "}
          <button type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {!jobs && !failed && <p>Loading jobs…</p>}

      {jobs && (
        <div className="table-card">
          <div className="table-toolbar">
            <div className="table-filters" role="group" aria-label="Filter jobs by visit date">
              {FILTERS.map(({ key, label, test }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filterKey === key}
                  onClick={() => setFilterKey(key)}
                >
                  {label} <span>{jobs.filter(test).length}</span>
                </button>
              ))}
            </div>
            <input
              type="search"
              value={search}
              onChange={({ target }) => setSearch(target.value)}
              placeholder="Search company, role, branch…"
              aria-label="Search jobs"
            />
          </div>

          {visible.length > 0 ? (
            <ul className="job-list">
              {visible.map((job) => (
                <li key={job._id}>
                  <Link to={`/admin/jobapplications/${job._id}`}>
                    <img src={getCompanyLogo(job.company)} alt="" />
                    <span className="job-name">
                      <strong>{job.jobRole}</strong>
                      {job.company?.name}
                    </span>
                    <span className="job-pay">
                      <strong>{job.compensation} LPA</strong>
                      {offerLabel(job.offerType) || "No offer type"}
                    </span>
                    <span className="job-branches">
                      {(job.eligibility?.branchesAllowed || []).join(", ") || "No branches set"}
                    </span>
                    <span className="job-date">
                      {job.testDay ? moment(job.testDay).format("D MMM YYYY") : "No date"}
                    </span>
                    <ChevronRight aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="table-empty">
              {search
                ? `No jobs match “${search}”.`
                : filterKey === "upcoming"
                ? "No company visits are coming up."
                : "No jobs to show."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

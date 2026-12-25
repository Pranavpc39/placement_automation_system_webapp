import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import CheckCircle from "@mui/icons-material/CheckCircle";
import useApi from "../../utils/useApi";
import getCompanyLogo from "../../utils/companyLogos";
import { blockedReason } from "../../utils/eligibility";
import { formatDate } from "../../utils/student";
import { offerLabel } from "../AdminLayout/jobForm";
import JobDialog from "../../Components/JobDialog";
import "../../Components/Grid/AdminTable.css";
import "../AdminLayout/AdminForms.css";
import "./Companies.css";

const FILTERS = [
  { key: "all", label: "All", test: () => true, empty: "No jobs are posted yet." },
  {
    key: "open",
    label: "You can apply",
    test: ({ applied, blocked }) => !applied && !blocked,
    empty: "There are no more jobs you can apply for right now.",
  },
  {
    key: "applied",
    label: "Applied",
    test: ({ applied }) => applied,
    empty: "You have not applied for any jobs yet.",
  },
];
// Jobs the student can act on come first
const rank = ({ applied, blocked }) => (applied ? 1 : blocked ? 2 : 0);

const searchText = ({ job }) =>
  [
    job.company?.name,
    job.jobRole,
    offerLabel(job.offerType),
    ...(job.company?.jobLocation || []),
  ]
    .join(" ")
    .toLowerCase();

export default function Companies() {
  const studentId = useSelector((state) => state.userLogin.user.student._id);
  const api = useApi();
  const [jobs, setJobs] = useState(null);
  const [student, setStudent] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);
  const [failed, setFailed] = useState(false);
  const [filterKey, setFilterKey] = useState("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [jobList, record] = await Promise.all([
        api.get("/api/jobs"),
        api.get(`/api/students/${studentId}`),
      ]);
      setStudent(record.data);
      setAppliedIds(
        (record.data.jobApplications || []).filter(({ job }) => job).map(({ job }) => job._id)
      );
      setJobs(jobList.data);
    } catch (err) {
      setFailed(true);
    }
  }, [api, studentId]);

  useEffect(() => {
    load();
  }, [load]);

  const entries = useMemo(
    () =>
      (jobs || [])
        .map((job) => ({
          job,
          applied: appliedIds.includes(job._id),
          blocked: blockedReason(job, student),
        }))
        .sort(
          (a, b) => rank(a) - rank(b) || new Date(b.job.testDay) - new Date(a.job.testDay)
        ),
    [jobs, student, appliedIds]
  );

  const filter = FILTERS.find(({ key }) => key === filterKey);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = entries
    .filter(filter.test)
    .filter((entry) => words.every((word) => searchText(entry).includes(word)));
  const opened = entries.find(({ job }) => job._id === openId);

  return (
    <div className="form-page">
      <h1>Company List</h1>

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
        <>
          <div className="table-toolbar company-toolbar">
            <div className="table-filters" role="group" aria-label="Filter jobs">
              {FILTERS.map(({ key, label, test }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filterKey === key}
                  onClick={() => setFilterKey(key)}
                >
                  {label} <span>{entries.filter(test).length}</span>
                </button>
              ))}
            </div>
            <input
              type="search"
              value={search}
              onChange={({ target }) => setSearch(target.value)}
              placeholder="Search company, role, city…"
              aria-label="Search jobs"
            />
          </div>

          {visible.length > 0 ? (
            <ul className="company-grid">
              {visible.map(({ job, applied, blocked }) => (
                <li key={job._id}>
                  <button type="button" onClick={() => setOpenId(job._id)}>
                    <span className="company-head">
                      <img src={getCompanyLogo(job.company)} alt="" />
                      <span>
                        <strong>{job.jobRole}</strong>
                        {job.company?.name}
                      </span>
                    </span>
                    <span className="company-pay">
                      <strong>{job.compensation} LPA</strong>
                      {offerLabel(job.offerType)}
                    </span>
                    <span>{job.company?.jobLocation?.join(", ") || "Location not given"}</span>
                    <span>{job.testDay ? `Visit on ${formatDate(job.testDay)}` : "No visit date"}</span>
                    <span
                      className={
                        "company-status" + (applied ? " is-applied" : blocked ? " is-blocked" : "")
                      }
                    >
                      {applied ? (
                        <>
                          <CheckCircle fontSize="inherit" aria-hidden="true" /> Applied
                        </>
                      ) : (
                        blocked || "View and apply"
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="company-empty">{search ? `No jobs match “${search}”.` : filter.empty}</p>
          )}
        </>
      )}

      {opened && (
        <JobDialog
          {...opened}
          student={student}
          onApplied={(id) => setAppliedIds((prev) => [...prev, id])}
          onWithdrawn={(id) => setAppliedIds((prev) => prev.filter((applied) => applied !== id))}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

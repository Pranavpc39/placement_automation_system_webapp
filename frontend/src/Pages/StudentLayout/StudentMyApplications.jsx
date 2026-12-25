import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import moment from "moment";
import ChevronRight from "@mui/icons-material/ChevronRight";
import useApi from "../../utils/useApi";
import getCompanyLogo from "../../utils/companyLogos";
import { formatDate } from "../../utils/student";
import { offerLabel } from "../AdminLayout/jobForm";
import JobDialog from "../../Components/JobDialog";
import "../../Components/Grid/AdminTable.css";
import "../AdminLayout/AdminForms.css";
import "../AdminLayout/Jobs.css";
import "./Companies.css";

const isUpcoming = ({ job }) => job.testDay && moment(job.testDay).isSameOrAfter(moment(), "day");
const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "upcoming", label: "Upcoming visits", test: isUpcoming },
  { key: "past", label: "Past visits", test: (entry) => !isUpcoming(entry) },
];

// The server keeps the placed student's company name and role, not the job id
const isPlacedHere = (student, job) =>
  student.isPlaced &&
  student.jobRole === job.jobRole &&
  (!student.companyPlaced || student.companyPlaced === job.company?.name);

export default function StudentMyApplications() {
  const studentId = useSelector((state) => state.userLogin.user.student._id);
  const api = useApi();
  const [student, setStudent] = useState(null);
  const [entries, setEntries] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filterKey, setFilterKey] = useState("all");
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      // The student record has the applications; the job list has the full jobs
      const [record, jobs] = await Promise.all([
        api.get(`/api/students/${studentId}`),
        api.get("/api/jobs"),
      ]);
      const byId = Object.fromEntries(jobs.data.map((job) => [job._id, job]));
      setStudent(record.data);
      setEntries(
        (record.data.jobApplications || [])
          .filter(({ job }) => job && byId[job._id])
          .map(({ _id, job, createdAt }) => ({ id: _id, appliedOn: createdAt, job: byId[job._id] }))
          .sort((a, b) => new Date(b.job.testDay) - new Date(a.job.testDay))
      );
    } catch (err) {
      setFailed(true);
    }
  }, [api, studentId]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (entries || []).filter(FILTERS.find(({ key }) => key === filterKey).test),
    [entries, filterKey]
  );
  const opened = entries?.find(({ job }) => job._id === openId);

  return (
    <div className="form-page">
      <div className="jobs-title">
        <h1>My Applications</h1>
        {entries?.length > 0 && (
          <Link className="btn-main" to="/student/companies">
            Find jobs
          </Link>
        )}
      </div>

      {failed && (
        <p className="form-alert" role="alert">
          Could not load your applications.{" "}
          <button type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {!entries && !failed && <p>Loading your applications…</p>}

      {entries?.length === 0 && (
        <div className="form-card applications-empty">
          <h2>You have not applied for any jobs yet</h2>
          <p>Jobs you apply for in the Company List show here, with their visit dates.</p>
          <Link className="btn-main" to="/student/companies">
            Open the Company List
          </Link>
        </div>
      )}

      {entries?.length > 0 && (
        <div className="table-card">
          <div className="table-toolbar">
            <div className="table-filters" role="group" aria-label="Filter by visit date">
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
          </div>

          {visible.length > 0 ? (
            <ul className="job-list">
              {visible.map((entry) => {
                const { id, job, appliedOn } = entry;
                const placed = isPlacedHere(student, job);
                return (
                  <li key={id}>
                    <button type="button" onClick={() => setOpenId(job._id)}>
                      <img src={getCompanyLogo(job.company)} alt="" />
                      <span className="job-name">
                        <strong>{job.jobRole}</strong>
                        {job.company?.name}
                      </span>
                      <span className="job-pay">
                        <strong>{job.compensation} LPA</strong>
                        {offerLabel(job.offerType)}
                      </span>
                      <span>Applied on {formatDate(appliedOn)}</span>
                      <span className="job-date">
                        <strong>{job.testDay ? moment(job.testDay).format("D MMM YYYY") : "No date"}</strong>
                        <span
                          className={`status-pill is-${
                            placed ? "placed" : isUpcoming(entry) ? "pending" : "open"
                          }`}
                        >
                          {placed ? "Placed" : isUpcoming(entry) ? "Upcoming" : "Visit done"}
                        </span>
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="table-empty">
              {filterKey === "upcoming"
                ? "None of your companies is visiting soon."
                : "No applications to show."}
            </p>
          )}
        </div>
      )}

      {opened && (
        <JobDialog
          job={opened.job}
          student={student}
          applied
          onApplied={() => {}}
          onWithdrawn={() => {
            setOpenId(null);
            load();
          }}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

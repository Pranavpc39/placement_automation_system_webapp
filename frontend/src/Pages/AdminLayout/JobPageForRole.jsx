import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import moment from "moment";
import useApi from "../../utils/useApi";
import getCompanyLogo from "../../utils/companyLogos";
import EditJobForm from "../../Components/EditJobForm";
import StudentsTable, {
  APPLICANT_COLUMNS,
  PLACED_COLUMNS,
} from "../../Components/Grid/StudentsTable";
import "./AdminForms.css";
import "./Jobs.css";

const canBePlaced = (student) => !student.isPlaced && !student.isPlacedDream;
const count = (ids) => `${ids.length} ${ids.length === 1 ? "student" : "students"}`;

export default function JobPageForRole() {
  const { jobId } = useParams();
  const api = useApi();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [job, applications, placements] = await Promise.all([
        api.get(`/api/jobs/${jobId}`),
        api.get(`/api/jobapplications/${jobId}`),
        api.get(`/api/jobs/${jobId}/placed`),
      ]);
      setData({
        job: job.data,
        // student is empty when the student's account was deleted
        applicants: applications.data
          .filter(({ student }) => student)
          .map(({ student }) => ({ ...student, academicDetails: student.academicDetails?.[0] })),
        placed: placements.data.map(({ student }) => student).filter(Boolean),
      });
    } catch (err) {
      setFailed(true);
    }
  }, [api, jobId]);

  useEffect(() => {
    load();
  }, [load]);

  const actions = useMemo(() => {
    const url = `/api/jobs/${jobId}/placed`;
    return {
      place: {
        label: "Mark as placed",
        question: "Mark these students as placed?",
        confirmLabel: "Mark as placed",
        run: async (ids) => {
          await api.post(url, { placedStudents: ids });
          setMessage(`${count(ids)} marked as placed.`);
          await load();
        },
      },
      remove: {
        label: "Remove placement",
        question: "Remove the placement for these students?",
        confirmLabel: "Remove placement",
        danger: true,
        run: async (ids) => {
          await api.patch(url, { placedStudents: ids });
          setMessage(`Placement removed for ${count(ids)}.`);
          await load();
        },
      },
    };
  }, [api, jobId, load]);

  const back = (
    <Link className="job-back" to="/admin/jobdetailsedit">
      ← All jobs
    </Link>
  );
  const error = failed && (
    <p className="form-alert" role="alert">
      Could not load this job.{" "}
      <button type="button" onClick={load}>
        Try again
      </button>
    </p>
  );

  if (!data) {
    return (
      <div className="form-page">
        {back}
        {error || <p>Loading job…</p>}
      </div>
    );
  }

  const { job, applicants, placed } = data;
  const companyName = job.company?.name || "";
  const tabs = [
    { key: "applicants", label: "Applicants", total: applicants.length },
    { key: "placed", label: "Placed students", total: placed.length },
    { key: "edit", label: "Edit details" },
  ];
  const tab = tabs.some(({ key }) => key === params.get("tab")) ? params.get("tab") : "applicants";
  const summary = [
    companyName,
    job.compensation && `${job.compensation} LPA`,
    job.testDay && `Visit on ${moment(job.testDay).format("D MMMM YYYY")}`,
  ].filter(Boolean);
  const fileName = (list) => `${companyName} ${job.jobRole} ${list}`.replace(/[^\w-]+/g, "_");

  return (
    <div className="form-page">
      {back}
      <header className="job-head">
        <img src={getCompanyLogo(job.company)} alt="" />
        <div>
          <h1>{job.jobRole}</h1>
          <p>{summary.join(" | ")}</p>
        </div>
      </header>

      <div className="job-tabs" role="tablist" aria-label="Job sections">
        {tabs.map(({ key, label, total }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`panel-${key}`}
            onClick={() => {
              setMessage("");
              setParams({ tab: key }, { replace: true });
            }}
          >
            {label} {total !== undefined && <span>{total}</span>}
          </button>
        ))}
      </div>

      {error}
      {message && (
        <p className="job-message" role="status">
          {message}
        </p>
      )}

      {tab === "applicants" && (
        <div role="tabpanel" id="panel-applicants" aria-labelledby="tab-applicants">
          <StudentsTable
            students={applicants}
            columns={APPLICANT_COLUMNS}
            isSelectable={canBePlaced}
            emptyText="No students have applied yet."
            fileName={fileName("applicants")}
            action={actions.place}
          />
        </div>
      )}
      {tab === "placed" && (
        <div role="tabpanel" id="panel-placed" aria-labelledby="tab-placed">
          <StudentsTable
            students={placed}
            columns={PLACED_COLUMNS}
            emptyText="No students are placed in this job yet. Tick them under Applicants to mark them as placed."
            fileName={fileName("placed")}
            action={actions.remove}
          />
        </div>
      )}
      {/* Stays on the page while hidden, so switching tabs keeps unsaved changes */}
      <div role="tabpanel" id="panel-edit" aria-labelledby="tab-edit" hidden={tab !== "edit"}>
        <EditJobForm key={jobId} job={job} onSaved={load} />
      </div>
    </div>
  );
}
